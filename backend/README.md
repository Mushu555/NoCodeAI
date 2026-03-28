# No-Code AI Engineering Stack Backend

This is the FastAPI backend for the No-Code AI Engineering Stack.

## Features
- Dataset upload and management
- Data preprocessing
- Model training (scikit-learn, XGBoost, AutoML)
- Model evaluation and reporting
- Feature importance visualization
- PostgreSQL database integration

## Setup
1. Copy `.env.example` to `.env` and set your database credentials.
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the server:
   ```bash
   uvicorn main:app --reload
   ```

## Docker
To run with Docker:
```bash
docker build -t no-code-ai-backend .
docker run --env-file .env -p 8000:8000 no-code-ai-backend
```
