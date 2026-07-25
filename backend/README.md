# NoCodeAI — Backend

FastAPI service that handles dataset ingestion, preprocessing, model training, evaluation, and prediction for the NoCodeAI platform.

See the [root README](../README.md) for the full API reference and project overview.

## Responsibilities

- Dataset upload and column inspection (CSV, Excel, JSON)
- Preprocessing: missing-value handling, scaling, categorical encoding
- Model training with scikit-learn and XGBoost, plus an AutoML mode that compares algorithms
- Asynchronous training jobs with status and log endpoints
- Model evaluation, feature importance, and prediction serving
- Report generation

## Requirements

Python 3.11+.

## Setup

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Interactive API docs: `http://localhost:8000/docs`

## Configuration

Create a `.env` file in this directory:

```bash
API_KEY=              # optional — see the note under Storage & auth
```

No configuration is required to run locally.

## Storage and auth

- **Persistence is a flat JSON file**, `db.json`, holding datasets, projects, models, reports, and settings. It is rewritten in full on every mutation, so it is not safe under concurrent writes.
- Uploaded files go to `uploads/`; trained models are serialised with joblib into `saved_models/`. Both are local filesystem paths, so the service does not scale horizontally without changes.
- `database.py` contains an async SQLAlchemy engine reading `DATABASE_URL`. It is **not imported by `main.py`** and is currently unused — it is scaffolding for a future move off the JSON store.
- An API-key verifier (`_verify`) is defined in `main.py` but is **not applied to any route**. All endpoints are unauthenticated as it stands.
- CORS is configured to allow all origins.

## Docker

```bash
docker build -t nocodeai-backend .
docker run --env-file .env -p 8000:8000 nocodeai-backend
```

`uploads/`, `saved_models/`, and `db.json` are container-local. Mount a volume to persist them across restarts.
