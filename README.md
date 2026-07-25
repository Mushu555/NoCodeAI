# NoCodeAI

A low-code / no-code platform for building, training, evaluating, and deploying machine learning models through a web UI — no ML code required.

The project is a two-part application: a **Next.js** frontend and a **FastAPI** backend that does the actual data processing and model training with scikit-learn and XGBoost.

---

## Features

| Area | What it does |
| --- | --- |
| **Projects** | Create, update, and delete projects; group datasets and models under them |
| **Dataset upload** | Upload CSV, Excel (`.xlsx`/`.xls`), or JSON files and inspect their columns |
| **Preprocessing** | Handle missing values (drop / mean / median / mode), scale features (standard, min-max, robust), encode categoricals |
| **Model training** | Random Forest, Gradient Boosting, Logistic/Linear Regression, SVM, Decision Tree, and XGBoost — for both classification and regression |
| **AutoML** | Train and compare several algorithms in one pass |
| **Job tracking** | Poll training job status and stream logs |
| **Evaluation** | Accuracy, precision, recall, F1 for classifiers; RMSE, MAE, R² for regressors |
| **Feature importance** | Inspect which features drive a trained model |
| **Deployment** | Expose a trained model behind a prediction endpoint |
| **Reports** | Generate downloadable summaries of a project's results |
| **Settings** | Concurrency limits and dataset visibility |
| **Theming** | Dark / light mode |

---

## Tech stack

**Frontend**
- Next.js 16 (App Router) with React 19 and TypeScript 5
- Tailwind CSS v4
- Recharts (charts), Lucide React (icons), next-themes (theming), react-hot-toast (notifications)

**Backend**
- FastAPI + Uvicorn
- scikit-learn, XGBoost, pandas, NumPy
- joblib for model serialisation, openpyxl for Excel input
- JSON file persistence (`backend/db.json`)

---

## Repository layout

```
.
├── backend/                  # FastAPI service
│   ├── main.py               # All API routes, ML pipeline, JSON persistence
│   ├── database.py           # SQLAlchemy async setup (not currently wired in)
│   ├── db.json               # Flat-file datastore
│   ├── uploads/              # Uploaded datasets (runtime)
│   ├── saved_models/         # Serialised .joblib models (runtime)
│   ├── requirements.txt
│   └── Dockerfile
├── src/
│   ├── app/                  # Next.js App Router pages
│   │   ├── page.tsx          # Dashboard
│   │   ├── projects/
│   │   ├── dataset-upload/
│   │   ├── data-preprocessing/
│   │   ├── model-training/
│   │   ├── automl/
│   │   ├── model-evaluation/
│   │   ├── feature-importance/
│   │   ├── deploy-model/
│   │   ├── reports/
│   │   ├── settings/
│   │   └── help/
│   ├── components/           # Layout, Sidebar, Navbar, Dashboard, Logo
│   └── lib/apiFetch.ts       # Thin fetch wrapper that targets the backend
└── public/
```

---

## Getting started

You need **Node.js 20+** and **Python 3.11+**. Run both services — the frontend is not useful on its own.

### 1. Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

The API is now at `http://localhost:8000`. Interactive docs are at `http://localhost:8000/docs`.

### 2. Frontend

From the repository root, in a second terminal:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

---

## Configuration

Create `.env.local` in the repository root:

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
NEXT_PUBLIC_API_KEY=                 # optional; see security note below
```

And `backend/.env` if you want to set an API key:

```bash
API_KEY=                             # optional
```

Both default to sensible local values, so you can skip this entirely for local development.

---

## API reference

All routes are served from the backend root.

**Datasets**
```
POST   /datasets/upload
GET    /datasets
GET    /datasets/{dataset_id}
GET    /datasets/{dataset_id}/columns
POST   /preprocess
```

**Training and models**
```
POST   /train
GET    /train/{job_id}/status
GET    /train/{job_id}/logs
GET    /models
GET    /models/{model_id}/evaluate
GET    /models/{model_id}/feature-importance
POST   /models/{model_id}/deploy
POST   /predict/{model_id}
```

**Projects**
```
GET    /projects
POST   /projects
GET    /projects/{project_id}
PUT    /projects/{project_id}
DELETE /projects/{project_id}
GET    /projects/{project_id}/datasets
GET    /projects/{project_id}/models
```

**Other**
```
GET    /
POST   /reports/generate
GET    /settings
POST   /settings
```

---

## Docker (backend)

```bash
cd backend
docker build -t nocodeai-backend .
docker run --env-file .env -p 8000:8000 nocodeai-backend
```

Note that `uploads/`, `saved_models/`, and `db.json` live inside the container. Mount a volume if you need them to survive a restart.

---

## Current limitations

Worth knowing before deploying this anywhere public:

- **No working authentication.** An API-key check exists in `main.py` but is not attached to any route, so every endpoint is currently open.
- **CORS is fully open** (`allow_origins=["*"]`).
- **Storage is a single JSON file.** `backend/db.json` is rewritten on every change — fine for a demo, not safe for concurrent writes. `database.py` contains an unused SQLAlchemy/PostgreSQL setup if you want to migrate.
- **State is local to the filesystem.** Uploads and trained models are written to disk beside the app, so the backend does not scale horizontally as-is.
- `NEXT_PUBLIC_API_KEY` is bundled into client-side JavaScript by Next.js and is visible to anyone using the app. It is not a secret.

---

## Contributing

This is a final-year B.Tech project. Issues and pull requests for improvements or bug fixes are welcome.

## License

MIT
