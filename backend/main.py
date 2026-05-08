from fastapi import FastAPI, UploadFile, File, Form, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from typing import Optional
import os
import uuid
import asyncio

app = FastAPI()

# Allow CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Simple in-memory stores (replace with DB integration later)
_DATASETS = {}
_PROJECTS = {}
_TRAININGS = {}
_MODELS = {}
_REPORTS = {}

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)


@app.get("/")
def read_root():
    return {"message": "No-Code AI Engineering Stack Backend Running"}


@app.post("/datasets/upload")
async def upload_dataset(file: UploadFile = File(...), name: Optional[str] = Form(None)):
    """Accept a dataset file upload and register it."""
    dataset_id = str(uuid.uuid4())
    filename = f"{dataset_id}_{file.filename}"
    dest = os.path.join(UPLOAD_DIR, filename)
    with open(dest, "wb") as f:
        content = await file.read()
        f.write(content)

    _DATASETS[dataset_id] = {
        "id": dataset_id,
        "name": name or file.filename,
        "filename": filename,
        "path": dest,
        "size": len(content),
    }

    return {"dataset_id": dataset_id, "name": _DATASETS[dataset_id]["name"]}


@app.get("/datasets")
def list_datasets():
    return list(_DATASETS.values())


@app.get("/datasets/{dataset_id}")
def get_dataset(dataset_id: str):
    ds = _DATASETS.get(dataset_id)
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")
    return ds


@app.post("/preprocess")
async def start_preprocessing(dataset_id: str = Form(...), steps: Optional[str] = Form(None)):
    """Stub endpoint to start preprocessing for a dataset."""
    if dataset_id not in _DATASETS:
        raise HTTPException(status_code=404, detail="Dataset not found")

    job_id = str(uuid.uuid4())
    _TRAININGS[job_id] = {"id": job_id, "type": "preprocess", "status": "queued", "logs": []}

    async def _run_preprocess():
        _TRAININGS[job_id]["status"] = "running"
        _TRAININGS[job_id]["logs"].append("Preprocessing started")
        await asyncio.sleep(1)
        _TRAININGS[job_id]["logs"].append(f"Applied steps: {steps}")
        await asyncio.sleep(1)
        _TRAININGS[job_id]["logs"].append("Preprocessing completed")
        _TRAININGS[job_id]["status"] = "completed"

    asyncio.create_task(_run_preprocess())
    return {"job_id": job_id}


@app.post("/train")
async def start_training(dataset_id: str = Form(...), algorithm: str = Form("random_forest"), epochs: int = Form(10)):
    """Start a training job (simulated). Returns a job id."""
    if dataset_id not in _DATASETS:
        raise HTTPException(status_code=404, detail="Dataset not found")

    job_id = str(uuid.uuid4())
    _TRAININGS[job_id] = {"id": job_id, "type": "train", "status": "queued", "logs": []}

    async def _train():
        _TRAININGS[job_id]["status"] = "running"
        _TRAININGS[job_id]["logs"].append(f"Training started using {algorithm}")
        for epoch in range(1, epochs + 1):
            await asyncio.sleep(0.5)
            _TRAININGS[job_id]["logs"].append(f"Epoch {epoch}/{epochs} completed")
        # create a dummy model entry
        model_id = str(uuid.uuid4())
        _MODELS[model_id] = {
            "id": model_id,
            "dataset_id": dataset_id,
            "algorithm": algorithm,
            "metrics": {"accuracy": 0.85},
        }
        _TRAININGS[job_id]["logs"].append(f"Training completed. Model id: {model_id}")
        _TRAININGS[job_id]["status"] = "completed"

    asyncio.create_task(_train())
    return {"job_id": job_id}


@app.get("/train/{job_id}/status")
def training_status(job_id: str):
    job = _TRAININGS.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return {"id": job_id, "status": job["status"]}


@app.get("/train/{job_id}/logs")
def training_logs(job_id: str):
    job = _TRAININGS.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return {"id": job_id, "logs": job.get("logs", [])}


@app.get("/models")
def list_models():
    return list(_MODELS.values())


@app.get("/models/{model_id}/evaluate")
def evaluate_model(model_id: str):
    model = _MODELS.get(model_id)
    if not model:
        raise HTTPException(status_code=404, detail="Model not found")
    # return stored (dummy) metrics
    return {"model_id": model_id, "metrics": model.get("metrics", {})}


@app.get("/models/{model_id}/feature-importance")
def feature_importance(model_id: str):
    model = _MODELS.get(model_id)
    if not model:
        raise HTTPException(status_code=404, detail="Model not found")
    # return a dummy importance list
    return {"model_id": model_id, "feature_importance": {"feature_1": 0.6, "feature_2": 0.3, "feature_3": 0.1}}


@app.post("/models/{model_id}/deploy")
def deploy_model(model_id: str):
    model = _MODELS.get(model_id)
    if not model:
        raise HTTPException(status_code=404, detail="Model not found")
    # Return a simple deployment stub
    return {"model_id": model_id, "status": "deployed", "endpoint": f"/predict/{model_id}"}


@app.get("/projects")
def list_projects():
    return list(_PROJECTS.values())


@app.post("/projects")
def create_project(name: str = Form(...), description: Optional[str] = Form(None)):
    project_id = str(uuid.uuid4())
    _PROJECTS[project_id] = {"id": project_id, "name": name, "description": description}
    return _PROJECTS[project_id]


@app.get("/projects/{project_id}")
def get_project(project_id: str):
    p = _PROJECTS.get(project_id)
    if not p:
        raise HTTPException(status_code=404, detail="Project not found")
    return p


@app.put("/projects/{project_id}")
def update_project(project_id: str, name: Optional[str] = Form(None), description: Optional[str] = Form(None)):
    p = _PROJECTS.get(project_id)
    if not p:
        raise HTTPException(status_code=404, detail="Project not found")
    if name:
        p["name"] = name
    if description:
        p["description"] = description
    return p


@app.delete("/projects/{project_id}")
def delete_project(project_id: str):
    if project_id in _PROJECTS:
        del _PROJECTS[project_id]
        return JSONResponse({"detail": "Deleted"})
    raise HTTPException(status_code=404, detail="Project not found")


@app.post("/reports/generate")
def generate_report(dataset_id: str = Form(...), model_id: Optional[str] = Form(None)):
    report_id = str(uuid.uuid4())
    _REPORTS[report_id] = {"id": report_id, "dataset_id": dataset_id, "model_id": model_id, "status": "ready"}
    return _REPORTS[report_id]


@app.get("/settings")
def get_settings():
    # stub: return default settings
    return {"max_concurrent_jobs": 2, "allow_public_datasets": False}


@app.post("/settings")
def save_settings(max_concurrent_jobs: Optional[int] = Form(None), allow_public_datasets: Optional[bool] = Form(None)):
    # stub: accept settings but do not persist
    return {"max_concurrent_jobs": max_concurrent_jobs or 2, "allow_public_datasets": allow_public_datasets or False}
