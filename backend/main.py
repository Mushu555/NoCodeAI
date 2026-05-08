from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Security
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.security import APIKeyHeader
from typing import Optional
import os, uuid, asyncio, json
import pandas as pd
import numpy as np
from sklearn.ensemble import (
    RandomForestClassifier, RandomForestRegressor,
    GradientBoostingClassifier, GradientBoostingRegressor,
)
from sklearn.linear_model import LogisticRegression, LinearRegression
from sklearn.svm import SVC, SVR
from sklearn.tree import DecisionTreeClassifier, DecisionTreeRegressor
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.preprocessing import StandardScaler, MinMaxScaler, RobustScaler, LabelEncoder
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    mean_squared_error, r2_score, mean_absolute_error,
)
import joblib

try:
    from xgboost import XGBClassifier, XGBRegressor
    HAS_XGBOOST = True
except ImportError:
    HAS_XGBOOST = False

app = FastAPI(title="NeuralFlow API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Directories ────────────────────────────────────────────────────────────────
BASE_DIR    = os.path.dirname(__file__)
UPLOAD_DIR  = os.path.join(BASE_DIR, "uploads")
MODELS_DIR  = os.path.join(BASE_DIR, "saved_models")
DB_PATH     = os.path.join(BASE_DIR, "db.json")
os.makedirs(UPLOAD_DIR,  exist_ok=True)
os.makedirs(MODELS_DIR,  exist_ok=True)

# ── JSON Persistence ───────────────────────────────────────────────────────────
_DEFAULT_DB: dict = {
    "datasets": {},
    "projects": {},
    "models":   {},
    "reports":  {},
    "settings": {"max_concurrent_jobs": 2, "allow_public_datasets": False},
}

def _load_db() -> dict:
    if os.path.exists(DB_PATH):
        try:
            with open(DB_PATH) as f:
                return json.load(f)
        except Exception:
            pass
    return {k: (dict(v) if isinstance(v, dict) else v) for k, v in _DEFAULT_DB.items()}

def _save_db() -> None:
    with open(DB_PATH, "w") as f:
        json.dump(_DB, f, indent=2)

_DB: dict = _load_db()

# ── In-memory active-job store ─────────────────────────────────────────────────
_JOBS: dict = {}  # job_id -> {status, logs}

# ── Optional API-Key auth ──────────────────────────────────────────────────────
_API_KEY = os.getenv("API_KEY", "")
_key_header = APIKeyHeader(name="Authorization", auto_error=False)

def _verify(key: str = Security(_key_header)) -> None:
    if not _API_KEY:
        return
    if key != f"Bearer {_API_KEY}":
        raise HTTPException(status_code=401, detail="Invalid or missing API key")

# ── ML helpers ─────────────────────────────────────────────────────────────────

def _read_file(path: str) -> pd.DataFrame:
    ext = os.path.splitext(path)[1].lower()
    if ext in (".xlsx", ".xls"):
        return pd.read_excel(path)
    if ext == ".json":
        return pd.read_json(path)
    return pd.read_csv(path)


def _apply_steps(df: pd.DataFrame, steps: dict) -> pd.DataFrame:
    df = df.copy()
    num_cols = df.select_dtypes(include=[np.number]).columns.tolist()

    if steps.get("handleMissing"):
        m = steps.get("missingMethod", "drop")
        if m == "drop":
            df = df.dropna()
        elif m == "mean" and num_cols:
            df[num_cols] = df[num_cols].fillna(df[num_cols].mean())
        elif m == "median" and num_cols:
            df[num_cols] = df[num_cols].fillna(df[num_cols].median())
        elif m == "mode":
            mode = df.mode()
            if not mode.empty:
                df = df.fillna(mode.iloc[0])

    if steps.get("removeDuplicates"):
        df = df.drop_duplicates()

    if steps.get("normalize"):
        m = steps.get("normMethod", "standard")
        num_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        if num_cols:
            Scaler = {"standard": StandardScaler, "minmax": MinMaxScaler, "robust": RobustScaler}.get(m, StandardScaler)
            df[num_cols] = Scaler().fit_transform(df[num_cols])

    if steps.get("encodeCategorical"):
        m = steps.get("encodeMethod", "onehot")
        cat_cols = df.select_dtypes(include=["object", "category"]).columns.tolist()
        if cat_cols:
            if m == "label":
                for col in cat_cols:
                    df[col] = LabelEncoder().fit_transform(df[col].astype(str))
            else:
                df = pd.get_dummies(df, columns=cat_cols, drop_first=False)

    return df


def _detect_task(y: pd.Series) -> str:
    return "classification" if (y.dtype == "object" or y.nunique() <= 20) else "regression"


def _sklearn_model(algorithm: str, task: str, n_estimators: int = 100):
    clf = {
        "random_forest":      RandomForestClassifier(n_estimators=n_estimators, random_state=42),
        "logistic_regression":LogisticRegression(max_iter=1000, random_state=42),
        "svm":                SVC(probability=True, random_state=42),
        "gradient_boosting":  GradientBoostingClassifier(n_estimators=n_estimators, random_state=42),
        "decision_tree":      DecisionTreeClassifier(random_state=42),
    }
    reg = {
        "linear_regression":  LinearRegression(),
        "random_forest":      RandomForestRegressor(n_estimators=n_estimators, random_state=42),
        "svm":                SVR(),
        "gradient_boosting":  GradientBoostingRegressor(n_estimators=n_estimators, random_state=42),
        "decision_tree":      DecisionTreeRegressor(random_state=42),
    }
    if HAS_XGBOOST:
        clf["xgboost"] = XGBClassifier(n_estimators=n_estimators, random_state=42, eval_metric="logloss", verbosity=0)
        reg["xgboost"]  = XGBRegressor(n_estimators=n_estimators, random_state=42, verbosity=0)
    pool = clf if task == "classification" else reg
    return pool.get(algorithm) or pool.get("random_forest") or list(pool.values())[0]


def _metrics(model, X_test, y_test, task: str) -> dict:
    yp = model.predict(X_test)
    if task == "classification":
        avg = "weighted"
        return {
            "accuracy":  round(float(accuracy_score(y_test, yp)), 4),
            "precision": round(float(precision_score(y_test, yp, average=avg, zero_division=0)), 4),
            "recall":    round(float(recall_score(y_test, yp, average=avg, zero_division=0)), 4),
            "f1_score":  round(float(f1_score(y_test, yp, average=avg, zero_division=0)), 4),
        }
    return {
        "r2_score": round(float(r2_score(y_test, yp)), 4),
        "mse":      round(float(mean_squared_error(y_test, yp)), 4),
        "mae":      round(float(mean_absolute_error(y_test, yp)), 4),
        "rmse":     round(float(np.sqrt(mean_squared_error(y_test, yp))), 4),
    }


def _feature_importance(model, names: list) -> dict:
    try:
        if hasattr(model, "feature_importances_"):
            imp = model.feature_importances_
        elif hasattr(model, "coef_"):
            c = model.coef_
            imp = np.abs(c[0] if c.ndim > 1 else c)
        else:
            return {}
        s = imp.sum()
        if s > 0:
            imp = imp / s
        return {n: round(float(v), 4) for n, v in zip(names, imp)}
    except Exception:
        return {}


def _prep_X(df: pd.DataFrame, target: str) -> tuple:
    """Return (X, y, feature_names, label_encoder)."""
    X = df.drop(columns=[target])
    y = df[target]
    task = _detect_task(y)
    le = None
    if task == "classification" and y.dtype == "object":
        le = LabelEncoder()
        y = pd.Series(le.fit_transform(y), index=y.index)
    cat = X.select_dtypes(include=["object", "category"]).columns.tolist()
    if cat:
        X = pd.get_dummies(X, columns=cat, drop_first=False)
    X = X.fillna(X.median(numeric_only=True))
    return X, y, X.columns.tolist(), le, task


# ── Sync training (run in executor) ───────────────────────────────────────────

def _train_sync(dataset_path: str, algorithm: str, target_col: str,
                n_est: int, job_id: str, project_id: Optional[str]) -> dict:
    logs = _JOBS[job_id]["logs"]
    try:
        logs.append("Loading dataset …")
        df = _read_file(dataset_path)
        logs.append(f"Loaded {df.shape[0]} rows × {df.shape[1]} columns")

        if target_col not in df.columns:
            target_col = df.columns[-1]
            logs.append(f"Target not found — using last column: '{target_col}'")

        X, y, feat_names, le, task = _prep_X(df, target_col)
        logs.append(f"Task: {task} | Target: '{target_col}' | Features: {len(feat_names)}")

        X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42)
        logs.append(f"Split — train: {len(X_tr)}, test: {len(X_te)}")

        logs.append(f"Training {algorithm} (n_estimators={n_est if algorithm not in ('linear_regression','logistic_regression','svm') else 'N/A'}) …")
        model = _sklearn_model(algorithm, task, n_est)
        model.fit(X_tr, y_tr)
        logs.append("Training complete")

        met  = _metrics(model, X_te, y_te, task)
        fimp = _feature_importance(model, feat_names)
        logs.append(f"Metrics: {met}")

        model_id   = str(uuid.uuid4())
        model_path = os.path.join(MODELS_DIR, f"{model_id}.joblib")
        joblib.dump({"model": model, "feature_names": feat_names, "label_encoder": le, "task_type": task}, model_path)
        logs.append(f"Model saved — id: {model_id[:8]}")

        return {
            "model_id": model_id, "model_path": model_path,
            "algorithm": algorithm, "task_type": task,
            "target_column": target_col, "feature_names": feat_names,
            "metrics": met, "feature_importance": fimp, "project_id": project_id,
        }
    except Exception as exc:
        logs.append(f"ERROR: {exc}")
        raise


def _automl_sync(dataset_path: str, target_col: str,
                 job_id: str, project_id: Optional[str]) -> dict:
    logs = _JOBS[job_id]["logs"]
    try:
        logs.append("AutoML: loading dataset …")
        df = _read_file(dataset_path)
        logs.append(f"Loaded {df.shape[0]} rows × {df.shape[1]} columns")

        if target_col not in df.columns:
            target_col = df.columns[-1]

        X, y, feat_names, le, task = _prep_X(df, target_col)
        logs.append(f"Task: {task} | Target: '{target_col}'")

        if task == "classification":
            candidates = [
                ("random_forest",      RandomForestClassifier(n_estimators=50, random_state=42)),
                ("logistic_regression",LogisticRegression(max_iter=500, random_state=42)),
                ("gradient_boosting",  GradientBoostingClassifier(n_estimators=50, random_state=42)),
                ("decision_tree",      DecisionTreeClassifier(random_state=42)),
            ]
            if HAS_XGBOOST:
                candidates.append(("xgboost", XGBClassifier(n_estimators=50, random_state=42, eval_metric="logloss", verbosity=0)))
            scoring = "accuracy"
        else:
            candidates = [
                ("random_forest",     RandomForestRegressor(n_estimators=50, random_state=42)),
                ("linear_regression", LinearRegression()),
                ("gradient_boosting", GradientBoostingRegressor(n_estimators=50, random_state=42)),
                ("decision_tree",     DecisionTreeRegressor(random_state=42)),
            ]
            if HAS_XGBOOST:
                candidates.append(("xgboost", XGBRegressor(n_estimators=50, random_state=42, verbosity=0)))
            scoring = "r2"

        scores: dict = {}
        best_score = -np.inf
        best_name: Optional[str] = None
        best_model = None

        for name, m in candidates:
            try:
                logs.append(f"  Testing {name} …")
                cv = cross_val_score(m, X, y, cv=3, scoring=scoring, n_jobs=-1)
                s = float(cv.mean())
                scores[name] = round(s, 4)
                logs.append(f"  {name}: {s:.4f}")
                if s > best_score:
                    best_score, best_name, best_model = s, name, m
            except Exception as e:
                logs.append(f"  {name}: failed ({e})")

        if best_model is None:
            raise ValueError("All candidate models failed")

        logs.append(f"Best: {best_name} ({best_score:.4f}) — training on full data …")
        X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42)
        best_model.fit(X_tr, y_tr)

        met  = _metrics(best_model, X_te, y_te, task)
        met["cv_score"]   = round(best_score, 4)
        met["all_scores"] = scores
        fimp = _feature_importance(best_model, feat_names)

        model_id   = str(uuid.uuid4())
        model_path = os.path.join(MODELS_DIR, f"{model_id}.joblib")
        joblib.dump({"model": best_model, "feature_names": feat_names, "label_encoder": le, "task_type": task}, model_path)
        logs.append(f"AutoML complete — best: {best_name}, saved: {model_id[:8]}")

        return {
            "model_id": model_id, "model_path": model_path,
            "algorithm": f"automl:{best_name}", "task_type": task,
            "target_column": target_col, "feature_names": feat_names,
            "metrics": met, "feature_importance": fimp, "project_id": project_id,
        }
    except Exception as exc:
        logs.append(f"ERROR: {exc}")
        raise


def _preprocess_sync(dataset_path: str, steps: dict, job_id: str) -> str:
    logs = _JOBS[job_id]["logs"]
    logs.append("Loading dataset …")
    df = _read_file(dataset_path)
    logs.append(f"Original: {df.shape[0]} rows × {df.shape[1]} columns")
    df = _apply_steps(df, steps)
    logs.append(f"After preprocessing: {df.shape[0]} rows × {df.shape[1]} columns")
    out_path = os.path.join(UPLOAD_DIR, f"{job_id}_preprocessed.csv")
    df.to_csv(out_path, index=False)
    logs.append("Preprocessed dataset saved")
    return out_path


# ── Root ───────────────────────────────────────────────────────────────────────

@app.get("/")
def root():
    return {"message": "NeuralFlow API running", "xgboost": HAS_XGBOOST}


# ── Datasets ───────────────────────────────────────────────────────────────────

@app.post("/datasets/upload")
async def upload_dataset(
    file: UploadFile = File(...),
    name: Optional[str] = Form(None),
    project_id: Optional[str] = Form(None),
):
    dataset_id = str(uuid.uuid4())
    filename   = f"{dataset_id}_{file.filename}"
    dest       = os.path.join(UPLOAD_DIR, filename)
    content    = await file.read()
    with open(dest, "wb") as f:
        f.write(content)

    entry = {
        "id": dataset_id, "name": name or file.filename,
        "filename": filename, "path": dest,
        "size": len(content), "project_id": project_id,
    }
    _DB["datasets"][dataset_id] = entry
    if project_id and project_id in _DB["projects"]:
        _DB["projects"][project_id]["dataset_id"] = dataset_id
    _save_db()
    return {"dataset_id": dataset_id, "name": entry["name"]}


@app.get("/datasets")
def list_datasets():
    return list(_DB["datasets"].values())


@app.get("/datasets/{dataset_id}")
def get_dataset(dataset_id: str):
    ds = _DB["datasets"].get(dataset_id)
    if not ds:
        raise HTTPException(404, "Dataset not found")
    return ds


@app.get("/datasets/{dataset_id}/columns")
def dataset_columns(dataset_id: str):
    ds = _DB["datasets"].get(dataset_id)
    if not ds:
        raise HTTPException(404, "Dataset not found")
    try:
        df = _read_file(ds["path"])
        return {"columns": df.columns.tolist(), "shape": list(df.shape)}
    except Exception as e:
        raise HTTPException(500, f"Could not read dataset: {e}")


# ── Preprocessing ──────────────────────────────────────────────────────────────

@app.post("/preprocess")
async def start_preprocessing(
    dataset_id: str = Form(...),
    steps: Optional[str] = Form(None),
    project_id: Optional[str] = Form(None),
):
    ds = _DB["datasets"].get(dataset_id)
    if not ds:
        raise HTTPException(404, "Dataset not found")

    job_id = str(uuid.uuid4())
    _JOBS[job_id] = {"id": job_id, "type": "preprocess", "status": "queued", "logs": []}
    steps_dict = json.loads(steps) if steps else {}

    async def _run():
        _JOBS[job_id]["status"] = "running"
        loop = asyncio.get_event_loop()
        try:
            out_path = await loop.run_in_executor(
                None, _preprocess_sync, ds["path"], steps_dict, job_id
            )
            new_id   = str(uuid.uuid4())
            new_name = f"Preprocessed_{ds['name']}"
            new_entry = {
                "id": new_id, "name": new_name,
                "filename": os.path.basename(out_path),
                "path": out_path, "size": os.path.getsize(out_path),
                "project_id": project_id, "source_dataset_id": dataset_id,
            }
            _DB["datasets"][new_id] = new_entry
            if project_id and project_id in _DB["projects"]:
                _DB["projects"][project_id]["dataset_id"] = new_id
            _save_db()
            _JOBS[job_id]["status"] = "completed"
            _JOBS[job_id]["new_dataset_id"] = new_id
        except Exception as exc:
            _JOBS[job_id]["status"] = "failed"
            _JOBS[job_id]["logs"].append(f"Failed: {exc}")

    asyncio.create_task(_run())
    return {"job_id": job_id}


# ── Training ───────────────────────────────────────────────────────────────────

@app.post("/train")
async def start_training(
    dataset_id: str = Form(...),
    algorithm:  str = Form("random_forest"),
    epochs:     int = Form(10),
    target_column: Optional[str] = Form(None),
    project_id: Optional[str] = Form(None),
):
    ds = _DB["datasets"].get(dataset_id)
    if not ds:
        raise HTTPException(404, "Dataset not found")

    job_id     = str(uuid.uuid4())
    target_col = target_column or ""
    n_est      = max(10, epochs * 5)
    _JOBS[job_id] = {"id": job_id, "type": "train", "status": "queued", "logs": []}

    is_automl = algorithm.lower() == "automl"

    async def _run():
        _JOBS[job_id]["status"] = "running"
        loop = asyncio.get_event_loop()
        try:
            if is_automl:
                result = await loop.run_in_executor(
                    None, _automl_sync, ds["path"], target_col, job_id, project_id
                )
            else:
                result = await loop.run_in_executor(
                    None, _train_sync, ds["path"], algorithm, target_col, n_est, job_id, project_id
                )
            model_entry = {
                "id": result["model_id"], "dataset_id": dataset_id,
                "algorithm": result["algorithm"], "task_type": result["task_type"],
                "target_column": result["target_column"],
                "feature_names": result["feature_names"],
                "metrics": result["metrics"],
                "feature_importance": result["feature_importance"],
                "model_path": result["model_path"],
                "project_id": project_id,
            }
            _DB["models"][result["model_id"]] = model_entry
            if project_id and project_id in _DB["projects"]:
                _DB["projects"][project_id]["model_id"] = result["model_id"]
            _save_db()
            _JOBS[job_id]["status"] = "completed"
            _JOBS[job_id]["model_id"] = result["model_id"]
        except Exception as exc:
            _JOBS[job_id]["status"] = "failed"

    asyncio.create_task(_run())
    return {"job_id": job_id}


@app.get("/train/{job_id}/status")
def training_status(job_id: str):
    job = _JOBS.get(job_id)
    if not job:
        raise HTTPException(404, "Job not found")
    out = {"id": job_id, "status": job["status"]}
    if "model_id" in job:
        out["model_id"] = job["model_id"]
    if "new_dataset_id" in job:
        out["new_dataset_id"] = job["new_dataset_id"]
    return out


@app.get("/train/{job_id}/logs")
def training_logs(job_id: str):
    job = _JOBS.get(job_id)
    if not job:
        raise HTTPException(404, "Job not found")
    return {"id": job_id, "logs": job.get("logs", [])}


# ── Models ─────────────────────────────────────────────────────────────────────

@app.get("/models")
def list_models():
    return list(_DB["models"].values())


@app.get("/models/{model_id}/evaluate")
def evaluate_model(model_id: str):
    m = _DB["models"].get(model_id)
    if not m:
        raise HTTPException(404, "Model not found")
    return {
        "model_id": model_id,
        "algorithm": m.get("algorithm"),
        "task_type": m.get("task_type"),
        "target_column": m.get("target_column"),
        "metrics": m.get("metrics", {}),
    }


@app.get("/models/{model_id}/feature-importance")
def feature_importance(model_id: str):
    m = _DB["models"].get(model_id)
    if not m:
        raise HTTPException(404, "Model not found")
    return {"model_id": model_id, "feature_importance": m.get("feature_importance", {})}


@app.post("/models/{model_id}/deploy")
def deploy_model(model_id: str):
    m = _DB["models"].get(model_id)
    if not m:
        raise HTTPException(404, "Model not found")
    _DB["models"][model_id]["deployed"] = True
    _save_db()
    return {
        "model_id": model_id, "status": "deployed",
        "endpoint": f"/predict/{model_id}",
        "algorithm": m.get("algorithm"),
        "task_type": m.get("task_type"),
        "target_column": m.get("target_column"),
        "feature_names": m.get("feature_names", []),
    }


@app.post("/predict/{model_id}")
async def predict(model_id: str, body: dict):
    m = _DB["models"].get(model_id)
    if not m:
        raise HTTPException(404, "Model not found")
    model_path = m.get("model_path")
    if not model_path or not os.path.exists(model_path):
        raise HTTPException(404, "Model file missing — retrain the model")

    saved        = joblib.load(model_path)
    model        = saved["model"]
    feat_names   = saved["feature_names"]
    le           = saved.get("label_encoder")
    task         = saved.get("task_type", "classification")

    X = pd.DataFrame([body])
    cat = X.select_dtypes(include=["object"]).columns.tolist()
    if cat:
        X = pd.get_dummies(X, columns=cat, drop_first=False)
    X = X.reindex(columns=feat_names, fill_value=0)

    pred   = model.predict(X)
    result = le.inverse_transform(pred).tolist() if le is not None else pred.tolist()

    proba = None
    if hasattr(model, "predict_proba"):
        proba = model.predict_proba(X).tolist()

    return {"prediction": result, "probabilities": proba, "task_type": task}


# ── Projects ───────────────────────────────────────────────────────────────────

@app.get("/projects")
def list_projects():
    return list(_DB["projects"].values())


@app.post("/projects")
def create_project(name: str = Form(...), description: Optional[str] = Form(None)):
    pid = str(uuid.uuid4())
    _DB["projects"][pid] = {"id": pid, "name": name, "description": description}
    _save_db()
    return _DB["projects"][pid]


@app.get("/projects/{project_id}")
def get_project(project_id: str):
    p = _DB["projects"].get(project_id)
    if not p:
        raise HTTPException(404, "Project not found")
    return p


@app.put("/projects/{project_id}")
def update_project(project_id: str, name: Optional[str] = Form(None), description: Optional[str] = Form(None)):
    p = _DB["projects"].get(project_id)
    if not p:
        raise HTTPException(404, "Project not found")
    if name:
        p["name"] = name
    if description:
        p["description"] = description
    _save_db()
    return p


@app.delete("/projects/{project_id}")
def delete_project(project_id: str):
    if project_id not in _DB["projects"]:
        raise HTTPException(404, "Project not found")
    del _DB["projects"][project_id]
    _save_db()
    return JSONResponse({"detail": "Deleted"})


@app.get("/projects/{project_id}/datasets")
def list_project_datasets(project_id: str):
    if project_id not in _DB["projects"]:
        raise HTTPException(404, "Project not found")
    return [d for d in _DB["datasets"].values() if d.get("project_id") == project_id]


@app.get("/projects/{project_id}/models")
def list_project_models(project_id: str):
    if project_id not in _DB["projects"]:
        raise HTTPException(404, "Project not found")
    return [m for m in _DB["models"].values() if m.get("project_id") == project_id]


# ── Reports ────────────────────────────────────────────────────────────────────

@app.post("/reports/generate")
def generate_report(
    dataset_id: str = Form(...),
    model_id: Optional[str] = Form(None),
):
    ds = _DB["datasets"].get(dataset_id)
    if not ds:
        raise HTTPException(404, "Dataset not found")

    report_id = str(uuid.uuid4())

    try:
        df = _read_file(ds["path"])
        num_stats = {}
        try:
            num_stats = df.describe().round(4).to_dict()
        except Exception:
            pass
        dataset_stats = {
            "rows":          int(df.shape[0]),
            "columns":       int(df.shape[1]),
            "column_names":  df.columns.tolist(),
            "dtypes":        {c: str(t) for c, t in df.dtypes.items()},
            "missing_values":{c: int(df[c].isna().sum()) for c in df.columns},
            "total_missing": int(df.isna().sum().sum()),
            "duplicate_rows":int(df.duplicated().sum()),
            "memory_kb":     round(float(df.memory_usage(deep=True).sum()) / 1024, 2),
            "numeric_stats": num_stats,
        }
    except Exception as exc:
        dataset_stats = {"error": str(exc)}

    model_info = None
    if model_id:
        m = _DB["models"].get(model_id)
        if m:
            model_info = {
                "algorithm":          m.get("algorithm"),
                "task_type":          m.get("task_type"),
                "target_column":      m.get("target_column"),
                "metrics":            m.get("metrics", {}),
                "feature_importance": m.get("feature_importance", {}),
            }

    report = {
        "id": report_id, "dataset_id": dataset_id, "model_id": model_id,
        "status": "ready", "generated_at": str(pd.Timestamp.now()),
        "dataset": dataset_stats, "model": model_info,
    }
    _DB["reports"][report_id] = report
    _save_db()
    return report


# ── Settings ───────────────────────────────────────────────────────────────────

@app.get("/settings")
def get_settings():
    return _DB["settings"]


@app.post("/settings")
def save_settings(
    max_concurrent_jobs: Optional[int]  = Form(None),
    allow_public_datasets: Optional[bool] = Form(None),
):
    if max_concurrent_jobs is not None:
        _DB["settings"]["max_concurrent_jobs"] = max_concurrent_jobs
    if allow_public_datasets is not None:
        _DB["settings"]["allow_public_datasets"] = allow_public_datasets
    _save_db()
    return _DB["settings"]
