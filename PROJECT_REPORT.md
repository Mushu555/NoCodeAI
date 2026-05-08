# NeuralFlow — No-Code AI/ML Platform
## Project Report

---

## 1. Project Overview

**NeuralFlow** (also referred to as LowCodeAI) is a full-stack, browser-based **No-Code Machine Learning Platform**. It allows non-technical users — data analysts, business professionals, students — to build, train, evaluate, and deploy machine learning models entirely through a graphical user interface, without writing a single line of code.

The platform abstracts the entire ML pipeline — from raw data upload to live model deployment — into a guided, step-by-step workflow. It is designed as a self-hosted alternative to cloud-based AutoML services like Google AutoML, AWS SageMaker Canvas, or Azure ML Studio, but running locally on any machine.

---

## 2. Tech Stack

### 2.1 Frontend

| Technology | Version | Purpose |
|---|---|---|
| Next.js | 16.1.6 | React framework with App Router and file-based routing |
| React | 19.2.3 | UI component library |
| TypeScript | ^5 | Static typing across all components and utilities |
| Tailwind CSS | v4 | Utility-first CSS framework with dark mode support |
| Recharts | ^3.7.0 | Charting library — line charts, bar charts on dashboard |
| Lucide React | ^0.563.0 | Icon library used throughout the UI |
| next-themes | ^0.4.6 | Light / Dark / System theme switching |
| react-hot-toast | ^2.6.0 | Toast notification system |

### 2.2 Backend

| Technology | Purpose |
|---|---|
| FastAPI (Python) | REST API framework — handles all ML and data operations |
| scikit-learn | Real model training — RF, LR, SVM, GradientBoosting, DecisionTree |
| XGBoost | Optional high-performance gradient boosting algorithm |
| pandas | Data loading, preprocessing, CSV/Excel/JSON parsing |
| numpy | Numerical operations, array handling |
| joblib | Model serialization — saves trained models to disk |
| openpyxl | Excel file reading support |
| uvicorn | ASGI server that runs the FastAPI application |
| python-dotenv | Environment variable management |

### 2.3 Data Storage

| Layer | Technology | Details |
|---|---|---|
| Persistent metadata | JSON file (`db.json`) | Stores datasets, projects, models, reports, settings — survives server restarts |
| File storage | Disk (`backend/uploads/`) | Raw uploaded files and preprocessed CSVs |
| Model storage | Disk (`backend/saved_models/`) | Trained sklearn models saved as `.joblib` files |
| Active job state | In-memory Python dict | Real-time training status and logs during active runs |

---

## 3. System Architecture

```
┌────────────────────────────────────────────────────────────┐
│                    FRONTEND  (Next.js)                     │
│                                                            │
│  ┌──────────┐  ┌────────────────────────────────────────┐  │
│  │ Sidebar  │  │            Page Components             │  │
│  │ Navbar   │  │  Dashboard · Projects · Dataset Upload │  │
│  │ Layout   │  │  Preprocessing · Training · AutoML     │  │
│  └──────────┘  │  Evaluation · Features · Deploy        │  │
│                │  Reports · Settings · Help              │  │
│                └────────────────────────────────────────┘  │
│                          apiFetch utility                  │
│                   (auth header + base URL)                 │
└───────────────────────────┬────────────────────────────────┘
                            │  REST API  (fetch / FormData)
                            │  http://localhost:8000
┌───────────────────────────▼────────────────────────────────┐
│                    BACKEND  (FastAPI)                      │
│                                                            │
│  /datasets/upload   /datasets/{id}/columns                 │
│  /preprocess        /train    /train/{id}/status           │
│  /models            /models/{id}/evaluate                  │
│  /models/{id}/feature-importance                           │
│  /models/{id}/deploy   /predict/{id}                       │
│  /projects          /projects/{id}/datasets                │
│  /projects/{id}/models                                     │
│  /reports/generate  /settings                              │
│                                                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │  db.json     │  │   uploads/   │  │  saved_models/   │  │
│  │  (metadata)  │  │  (CSV files) │  │  (.joblib files) │  │
│  └──────────────┘  └──────────────┘  └──────────────────┘  │
└────────────────────────────────────────────────────────────┘
```

### 3.1 Communication Pattern
- All frontend-to-backend communication uses **REST over HTTP**
- Requests use `fetch()` wrapped in a centralized `apiFetch` utility (`src/lib/apiFetch.ts`) that attaches the base URL and optional API key header
- File and form data are sent as `multipart/form-data`
- JSON responses for all API endpoints
- **CORS is fully open** — suitable for local development

### 3.2 Async Job Pattern
Long-running operations (preprocessing, model training) follow an async job pattern:
1. Client sends a request → server immediately returns a `job_id`
2. Server runs the work as an `asyncio` task using `run_in_executor` (CPU-bound ML work runs in a thread pool to avoid blocking the event loop)
3. Client polls `GET /train/{job_id}/status` and `GET /train/{job_id}/logs` every second
4. When status becomes `completed` or `failed`, polling stops

---

## 4. Complete Workflow (End-to-End)

### Stage 1 — Project Management (`/projects`)

The user begins by creating a **Project**, which acts as a workspace container that groups all related work.

**What it does:**
- User enters a project name and optional description
- Project is stored with a unique UUID in `db.json`
- All datasets, training jobs, and models can be linked to a project via `project_id`

**How context flows:**
- Clicking **Open** on a project saves `{ id, name }` to `localStorage` under the key `activeProject`
- A blue **"Project: [name] ✕"** banner appears at the top of every subsequent page
- Each page reads `activeProject` on mount and switches its data-fetching endpoints to project-scoped routes (e.g., `/projects/{id}/datasets` instead of `/datasets`)
- Clicking ✕ clears the context and returns to global view

---

### Stage 2 — Dataset Upload (`/dataset-upload`)

The user uploads their raw data file.

**Supported formats:** CSV, Excel (.xlsx / .xls), JSON

**What happens:**
1. User selects a file via a drag-and-drop style picker
2. File is sent to `POST /datasets/upload` as `multipart/form-data`
3. Backend saves the file to `backend/uploads/{uuid}_{filename}` and registers it in `db.json`
4. Frontend parses the CSV client-side and immediately shows a **live 5-row preview** table with column headers

**API Endpoint:** `POST /datasets/upload`  
**Returns:** `{ dataset_id, name }`

---

### Stage 3 — Data Preprocessing (`/data-preprocessing`)

The user configures how raw data should be cleaned and transformed before training.

**Six configurable steps:**

| Step | Options |
|---|---|
| Handle Missing Values | Drop rows / Fill with mean / Fill with median / Fill with mode |
| Remove Duplicates | Toggle on/off |
| Normalize / Standardize | Standard Scaler / Min-Max Scaler / Robust Scaler |
| Encode Categorical Data | One-Hot Encoding / Label Encoding / Ordinal Encoding |
| Feature Selection | Correlation / Mutual Information / Chi-Square |

**What happens (real implementation):**
1. Backend reads the dataset using pandas
2. Applies the requested transformations in sequence
3. Saves the processed file as a new CSV: `{job_id}_preprocessed.csv`
4. Registers it as a new dataset named `Preprocessed_{original_name}`
5. Links the new dataset back to the active project

**Status polling:** Frontend polls `/train/{job_id}/status` every second and shows live status (queued → running → completed).

**API Endpoint:** `POST /preprocess`

---

### Stage 4a — Manual Model Training (`/model-training`)

The user selects an algorithm and trains a real scikit-learn model on their dataset.

**Configuration options:**
- Dataset (project-scoped if a project is active)
- **Target Column** — dropdown populated by `GET /datasets/{id}/columns`; defaults to the last column
- Algorithm: Random Forest, Logistic Regression, Linear Regression, Gradient Boosting, Decision Tree, SVM, XGBoost
- Estimators: controls `n_estimators` for tree-based models (input × 5)

**Training process (real implementation):**
1. Reads the dataset with pandas
2. Splits into features (X) and target (y) based on selected target column
3. Auto-detects task type: **classification** if target has ≤ 20 unique values or is non-numeric, otherwise **regression**
4. One-hot encodes categorical features automatically
5. Fills remaining NaN values with column medians
6. Splits 80/20 train/test
7. Trains the selected scikit-learn model
8. Computes real evaluation metrics on the test set
9. Saves the trained model to disk with `joblib.dump()`

**Metrics computed:**
- Classification: Accuracy, Precision, Recall, F1 Score (weighted average)
- Regression: R² Score, MSE, MAE, RMSE

**UI features:**
- Live progress bar (estimated from log count)
- Color-coded scrollable log console (errors in red, metrics in green)
- Displays final metrics inline when training completes

**API Endpoint:** `POST /train`

---

### Stage 4b — AutoML (`/automl`)

One-click automatic algorithm selection — the system picks the best model automatically.

**How it works:**
1. User selects dataset and target column
2. Backend tests multiple algorithms using **3-fold cross-validation**
3. Algorithms tested: Random Forest, Logistic Regression / Linear Regression, Gradient Boosting, Decision Tree, XGBoost (if installed)
4. Best algorithm by CV score is retrained on the full dataset
5. Model is saved and linked to the project

**UI features:**
- Algorithm comparison bar chart — all tested algorithms ranked by CV score, best highlighted in cyan
- Live AutoML log console
- Metric badges showing final performance
- Task type card (Classification / Regression)

**API Endpoint:** `POST /train` (with `algorithm: "automl"`)

---

### Stage 5 — Model Evaluation & Feature Importance

#### Model Evaluation (`/model-evaluation`)
- Select a trained model → calls `GET /models/{id}/evaluate`
- Returns real metrics stored at training time: accuracy, precision, recall, F1 (or R², MSE, MAE, RMSE for regression)
- Displays each metric in a stat card

#### Feature Importance (`/feature-importance`)
- Select a trained model → calls `GET /models/{id}/feature-importance`
- For tree-based models: uses `model.feature_importances_` (normalized)
- For linear models: uses `abs(model.coef_)` (normalized)
- Displays as a horizontal **Recharts BarChart**, features sorted by importance

---

### Stage 6 — Model Deployment (`/deploy-model`)

The trained model is exposed as a live, callable REST API endpoint.

**Deployment flow:**
1. User selects a trained model (project-scoped)
2. Clicks **Deploy as API** → `POST /models/{id}/deploy`
3. Backend marks model as deployed, returns the endpoint URL
4. Endpoint is displayed in a read-only input with a one-click **Copy** button

**Live Prediction Testing (Test Prediction Panel):**
After deployment, a panel appears with input fields for each feature (up to 10 shown). The user enters values and clicks **Run Prediction**, which calls `POST /predict/{model_id}` with the feature values as JSON. The result is displayed immediately with the predicted class/value and class probabilities (for classification models).

**Prediction logic:**
- Loads the saved `.joblib` model from disk
- One-hot encodes any categorical inputs
- Reindexes columns to match training feature order (missing features → 0)
- Returns `{ prediction, probabilities, task_type }`

**API Endpoints:** `POST /models/{id}/deploy`, `POST /predict/{id}`

---

### Supporting Pages

| Page | Description |
|---|---|
| **Dashboard (`/`)** | Overview stats (projects, models, datasets, accuracy), line chart of model performance trends, bar chart of dataset file types, Quick Start buttons, Recent Activity feed |
| **Reports (`/reports`)** | Generates a full report: dataset stats (rows, columns, dtypes, missing values, duplicates, pandas describe output), model metrics, feature importance bar chart, generated timestamp |
| **Settings (`/settings`)** | User profile, Light/Dark/System theme (via `next-themes`), storage usage bar, API integrations toggles. Settings are persisted to `db.json` |
| **Help / Docs (`/help`)** | Documentation page |

---

## 5. Machine Learning Concepts — In Depth

This section explains every ML concept used in NeuralFlow — what it is, why it exists, how it works mathematically, and exactly how this platform implements it.

---

### 5.1 What is Machine Learning?

Machine Learning (ML) is a method of teaching computers to make decisions or predictions by learning patterns from data — instead of being told explicit rules.

**Classic programming:**
```
Rules + Data → Output
(You write IF/ELSE logic manually)
```

**Machine Learning:**
```
Data + Expected Output → Rules (Model)
(The computer figures out the rules itself)
```

**Example:** Instead of writing rules like "if age > 30 AND income > 50000 THEN approve loan", you feed the computer thousands of past loan decisions and it learns the pattern on its own.

---

### 5.2 The ML Pipeline (Why Each Stage Exists)

Raw data from the real world is almost never ready for a machine learning algorithm. It has missing cells, inconsistent formats, text instead of numbers, wildly different scales, and irrelevant columns. The pipeline exists to take messy real-world data and convert it into something a mathematical algorithm can actually compute with.

```
Raw Data
    ↓
Data Preprocessing   ← Clean and transform
    ↓
Model Training       ← Learn patterns
    ↓
Model Evaluation     ← Measure how accurate
    ↓
Feature Importance   ← Understand what mattered
    ↓
Deployment           ← Use in production
```

---

### 5.3 Data Preprocessing — Complete Explanation

#### What is Preprocessing?

Preprocessing is the act of transforming raw data into a clean, consistent, numerical format that machine learning algorithms can work with. Algorithms like Random Forest or SVM are pure mathematics — they can only work on numbers, and they work better when those numbers are on similar scales and have no gaps.

---

#### Step 1 — Handle Missing Values

**What is it?**
Real datasets almost always have empty cells — a survey where someone skipped a question, a sensor that failed, a form field left blank. These are called **missing values** (shown as `NaN` — "Not a Number" in pandas).

**Why it matters:**
Most ML algorithms crash or produce garbage results if any cell is empty. The algorithm tries to do math on a blank cell and fails.

**The 4 methods and how they work:**

| Method | What it does | When to use |
|---|---|---|
| **Drop rows** | Deletes any row that has at least one missing value | When missing data is rare (< 5%) and random |
| **Fill with Mean** | Replaces each missing cell with the average of that column | Numeric data with a symmetric distribution (no extreme outliers) |
| **Fill with Median** | Replaces each missing cell with the middle value of that column | Numeric data with outliers — median is not affected by extreme values |
| **Fill with Mode** | Replaces each missing cell with the most frequent value | Categorical columns (e.g., "City" filled with the most common city) |

**How it works in code (pandas):**
```python
# Drop rows
df = df.dropna()

# Fill with mean
df[numeric_cols] = df[numeric_cols].fillna(df[numeric_cols].mean())

# Fill with median
df[numeric_cols] = df[numeric_cols].fillna(df[numeric_cols].median())

# Fill with mode
df = df.fillna(df.mode().iloc[0])
```

---

#### Step 2 — Remove Duplicates

**What is it?**
Duplicate rows are identical records that appear more than once — caused by data entry errors, system bugs, or merging datasets from multiple sources.

**Why it matters:**
If the same record appears 5 times, the model "sees" it 5 times during training and over-weights it. This biases the model toward patterns in that duplicated data and makes evaluation metrics unreliable (if the same row is in both train and test sets).

**How it works:**
```python
df = df.drop_duplicates()
# Keeps the first occurrence, removes all subsequent identical rows
```

---

#### Step 3 — Normalization / Standardization

**What is it?**
Different columns in a dataset often have completely different scales. For example:
- Age: 18 to 80
- Income: 20,000 to 500,000
- Number of children: 0 to 6

If you feed these raw numbers to an algorithm, it thinks "income" is 10,000× more important than "age" just because its numbers are bigger. Normalization/standardization rescales all columns to a comparable range.

**The 3 methods:**

**Standard Scaler (Standardization)**
Transforms data so that each column has a mean of 0 and a standard deviation of 1.

```
z = (x - mean) / std_deviation
```
- Example: If ages have mean=35 and std=10, then age=45 becomes (45-35)/10 = 1.0
- Result: values typically range from -3 to +3
- Best for: algorithms that assume a normal (bell-curve) distribution — Logistic Regression, SVM, Linear Regression

**Min-Max Scaler (Normalization)**
Squeezes all values into a 0 to 1 range.

```
x_scaled = (x - min) / (max - min)
```
- Example: If ages range from 18 to 80, then age=18 → 0.0, age=80 → 1.0, age=49 → 0.5
- Best for: Neural networks and when you know the data has no extreme outliers

**Robust Scaler**
Similar to Standard Scaler but uses the median and interquartile range (IQR) instead of mean and std.

```
x_scaled = (x - median) / IQR
```
- Best for: Data with outliers — since it uses median/IQR, extreme values don't distort the scaling

---

#### Step 4 — Encode Categorical Data

**What is it?**
Machine learning algorithms are mathematical — they can only process numbers. But datasets often contain text columns like "Color: Red/Green/Blue", "City: Mumbai/Delhi/Chennai", "Gender: Male/Female". These must be converted to numbers.

**The 3 encoding methods:**

**One-Hot Encoding**
Creates a new binary (0/1) column for each unique category value.

```
Original:          After One-Hot Encoding:
Color              Color_Red  Color_Green  Color_Blue
Red          →         1           0            0
Green        →         0           1            0
Blue         →         0           0            1
```
- Best for: Nominal categories (no order — like city names, colors, product types)
- Downside: Creates many columns if there are many unique values ("high cardinality")

**Label Encoding**
Assigns each category a unique integer.
```
Red → 0, Green → 1, Blue → 2
```
- Best for: Ordinal categories (categories with a natural order — like Small/Medium/Large → 0/1/2)
- Risk: The algorithm may interpret 2 (Blue) as "twice as much" as 1 (Green), which is wrong for non-ordered categories

**Ordinal Encoding**
Similar to label encoding but the order is explicitly defined — used when category order actually matters (e.g., education level: High School < Bachelor's < Master's < PhD).

**How it works in code:**
```python
# One-Hot (pandas)
df = pd.get_dummies(df, columns=['Color'])

# Label Encoding (scikit-learn)
from sklearn.preprocessing import LabelEncoder
df['Color'] = LabelEncoder().fit_transform(df['Color'])
```

---

#### Step 5 — Feature Selection

**What is it?**
A dataset might have 50 columns, but only 10 of them actually affect the outcome you're trying to predict. Irrelevant columns add noise, slow down training, and can actually hurt accuracy (called the "curse of dimensionality"). Feature selection identifies and keeps only the most relevant columns.

**The 3 methods:**

**Correlation**
Measures how much each feature moves together with the target. A correlation of 1.0 means they move perfectly together, 0 means no relationship, -1.0 means opposite movement.
- Features with correlation close to 0 with the target are dropped
- Also removes features that are highly correlated with each other (redundant)

**Mutual Information**
Measures how much knowing the value of a feature reduces uncertainty about the target. It captures non-linear relationships that correlation misses.
- Mutual Information = 0 means feature is completely independent of target
- Higher value = more informative feature

**Chi-Square (χ²)**
A statistical test for categorical features that checks whether the distribution of a feature is independent of the target. A high χ² score means the feature and target are strongly related.
- Only works on non-negative (classification) problems
- Commonly used for text classification and categorical data

---

#### Complete Preprocessing Flow in NeuralFlow

```
User uploads CSV
        ↓
pandas reads file into DataFrame
        ↓
Step 1: df.dropna() or fillna(mean/median/mode)
        ↓
Step 2: df.drop_duplicates()
        ↓
Step 3: StandardScaler / MinMaxScaler / RobustScaler
        on all numeric columns
        ↓
Step 4: pd.get_dummies() or LabelEncoder()
        on all object/category columns
        ↓
Processed DataFrame saved as new CSV
        ↓
New dataset registered in db.json
```

---

### 5.4 Model Training — Complete Explanation

#### Key Concepts

**What is a Model?**
A model is a mathematical function that takes input values (features) and produces an output (prediction). During training, the algorithm adjusts the internal parameters of this function until it can accurately predict the expected output from the input.

Think of it like this: a model is a very complicated calculator that has been "tuned" on past data so that when you give it new data, it gives you a good answer.

**Features vs Target**
- **Features (X):** The input columns — everything the model uses to make a decision (e.g., age, income, credit score)
- **Target (y):** The output column — what you want to predict (e.g., loan approved: yes/no, house price: $350,000)

**Train/Test Split**
The dataset is split into two parts:
- **Training set (80%):** The model learns from this data
- **Test set (20%):** The model is evaluated on data it has never seen

This is critical — if you test the model on the same data it trained on, it would look perfect but fail in real life. The test set simulates real-world data.

```
Dataset (100 rows)
    ├── Training set (80 rows) → Model learns patterns
    └── Test set    (20 rows) → Model tested on unseen data
```

**Classification vs Regression**
- **Classification:** Predicting a category — "Will this customer churn? Yes or No", "Which species of flower is this? Setosa/Versicolor/Virginica"
- **Regression:** Predicting a number — "What will this house sell for?", "How many units will we sell next month?"

NeuralFlow auto-detects the task type: if the target column has ≤ 20 unique values or contains text, it's treated as classification. Otherwise, regression.

---

#### The 7 Algorithms — What They Are and How They Work

**1. Random Forest**

A Random Forest is a collection (ensemble) of many Decision Trees. Each tree is trained on a random subset of the data and a random subset of features. Final prediction = majority vote (classification) or average (regression) across all trees.

```
Data → Tree 1 → Prediction A
     → Tree 2 → Prediction B   →  Vote/Average → Final Prediction
     → Tree 3 → Prediction C
     → ... (100 trees by default)
```

- **Strengths:** Handles missing values well, resistant to overfitting, works on both classification and regression, gives feature importances
- **Weaknesses:** Slow to train on very large datasets, hard to interpret individual trees
- **Best for:** General-purpose use, structured tabular data, when you want a reliable baseline
- **In sklearn:** `RandomForestClassifier` / `RandomForestRegressor`

---

**2. Decision Tree**

A Decision Tree splits the data into branches based on simple IF/THEN rules learned from the data. At each node, it asks a question about one feature (e.g., "Is age > 30?"). The tree keeps splitting until it reaches a leaf node with a prediction.

```
         [Age > 30?]
         /          \
       Yes            No
  [Income > 50k?]  → Denied
   /        \
 Yes         No
Approved    Denied
```

- **Strengths:** Completely interpretable — you can read exactly why a decision was made. Fast to train.
- **Weaknesses:** Prone to overfitting (memorizes training data). Small changes in data can produce very different trees.
- **Best for:** Situations where explainability is required (medical, legal, compliance)
- **In sklearn:** `DecisionTreeClassifier` / `DecisionTreeRegressor`

---

**3. Logistic Regression**

Despite the name, Logistic Regression is a **classification** algorithm. It models the probability that a data point belongs to a class using the logistic (sigmoid) function:

```
P(y=1) = 1 / (1 + e^(-z))    where z = w₁x₁ + w₂x₂ + ... + b
```

The model learns weights (w) for each feature that push the probability toward 0 or 1. If P > 0.5, predict class 1; otherwise predict class 0.

- **Strengths:** Fast, interpretable (weights show which features matter), works well on linearly separable data, gives probabilities not just labels
- **Weaknesses:** Can't learn non-linear patterns without feature engineering
- **Best for:** Binary classification (spam/not spam, fraud/not fraud), when you need probability scores
- **In sklearn:** `LogisticRegression`

---

**4. Linear Regression**

Linear Regression fits a straight line (or hyperplane in multiple dimensions) through the data to predict a continuous value:

```
y = w₁x₁ + w₂x₂ + ... + wₙxₙ + b
```

The algorithm finds the weights (w) that minimize the sum of squared differences between predicted and actual values (Ordinary Least Squares).

- **Strengths:** Extremely fast, fully interpretable (each weight = impact of that feature), no hyperparameters to tune
- **Weaknesses:** Assumes a linear relationship — fails when the relationship is curved or complex
- **Best for:** Predicting house prices, sales forecasting, any problem where the relationship is roughly linear
- **In sklearn:** `LinearRegression`

---

**5. Gradient Boosting**

Gradient Boosting builds trees sequentially — each new tree tries to fix the mistakes of all the previous trees. It "boosts" weak learners into a strong learner by focusing on the errors.

```
Round 1: Train Tree 1 on original data → Predictions → Errors
Round 2: Train Tree 2 to predict the errors from Round 1
Round 3: Train Tree 3 to predict remaining errors
...
Final: Sum all trees' predictions × learning rate
```

- **Strengths:** Usually the most accurate algorithm on tabular data, handles missing values, captures complex non-linear patterns
- **Weaknesses:** Slower to train than Random Forest, more hyperparameters to tune, prone to overfitting if not careful
- **Best for:** Competitions (Kaggle), high-accuracy requirements, structured data with complex patterns
- **In sklearn:** `GradientBoostingClassifier` / `GradientBoostingRegressor`

---

**6. SVM (Support Vector Machine)**

SVM finds the **maximum-margin hyperplane** that best separates two classes. It draws the widest possible "street" between the two classes, and the boundary is defined by the data points closest to it — called support vectors.

```
Class A: ○ ○ ○      ← Support vectors are on the edges
         ─────────  ← Maximum margin boundary
Class B: ● ● ●      ← Support vectors are on the edges
```

For non-linearly separable data, SVM uses a "kernel trick" to project data into higher dimensions where it becomes separable.

- **Strengths:** Very effective in high-dimensional spaces (many features), works well when classes are clearly separable, memory efficient
- **Weaknesses:** Slow on large datasets, sensitive to feature scaling (must normalize first), hard to interpret
- **Best for:** Text classification, image recognition, bioinformatics, small-to-medium datasets
- **In sklearn:** `SVC` (classification) / `SVR` (regression)

---

**7. XGBoost (Extreme Gradient Boosting)**

XGBoost is an optimized, faster version of Gradient Boosting with several engineering improvements: parallelization, cache optimization, regularization (L1/L2), and built-in handling of missing values. It consistently wins ML competitions.

- **Strengths:** Industry's fastest gradient boosting, handles missing values natively, regularization prevents overfitting, excellent accuracy
- **Weaknesses:** Many hyperparameters, harder to tune, requires separate installation
- **Best for:** When accuracy is the top priority, structured/tabular data, production ML systems
- **Library:** `xgboost` (separate from scikit-learn, wraps into the sklearn API)

---

#### Training Flow in NeuralFlow

```python
# 1. Read dataset
df = pd.read_csv(dataset_path)

# 2. Separate features and target
X = df.drop(columns=[target_column])   # all columns except target
y = df[target_column]                  # the column to predict

# 3. Detect task type
task = "classification" if y.nunique() <= 20 or y.dtype == "object" else "regression"

# 4. Encode text labels in target
if task == "classification" and y.dtype == "object":
    y = LabelEncoder().fit_transform(y)

# 5. Encode text columns in features
X = pd.get_dummies(X)          # one-hot encode all text columns

# 6. Fill any remaining NaN values
X = X.fillna(X.median())

# 7. Split 80/20
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)

# 8. Train the model
model = RandomForestClassifier(n_estimators=100)
model.fit(X_train, y_train)

# 9. Compute metrics on test set
y_pred = model.predict(X_test)
accuracy = accuracy_score(y_test, y_pred)

# 10. Save model
joblib.dump({"model": model, "feature_names": X.columns.tolist()}, "model.joblib")
```

---

### 5.5 AutoML — Complete Explanation

#### What Problem Does AutoML Solve?

Choosing the right algorithm is not obvious. A data scientist would typically:
1. Try 5–10 different algorithms
2. Tune hyperparameters for each one
3. Compare results
4. Pick the best one

This takes hours or days of expert work. AutoML automates this entire process — you just give it data and it returns the best model automatically.

#### What is Cross-Validation?

Before comparing algorithms, we need a fair way to measure how good each one is. Simply training and testing once isn't reliable — maybe the test set happened to be "easy" for one algorithm.

**k-Fold Cross-Validation** solves this by:
1. Splitting the data into k equal parts (folds) — NeuralFlow uses k=3
2. Training on k-1 folds and testing on the 1 remaining fold
3. Repeating k times so every fold serves as the test set once
4. Averaging all k scores

```
Fold 1: [TEST ] [TRAIN] [TRAIN]  → Score: 0.85
Fold 2: [TRAIN] [TEST ] [TRAIN]  → Score: 0.88
Fold 3: [TRAIN] [TRAIN] [TEST ]  → Score: 0.82
                                    ─────────────
                          CV Score: mean = 0.85
```

This gives a much more reliable estimate of real-world performance than a single train/test split.

#### AutoML Flow in NeuralFlow

```
User selects dataset + target column
            ↓
Auto-detect task type (classification or regression)
            ↓
For each candidate algorithm:
    ┌─────────────────────────────────────────┐
    │  Random Forest                          │
    │  Logistic / Linear Regression           │
    │  Gradient Boosting                      │ → 3-Fold CV → CV Score
    │  Decision Tree                          │
    │  XGBoost (if installed)                 │
    └─────────────────────────────────────────┘
            ↓
Rank all algorithms by CV score
            ↓
Best algorithm wins
            ↓
Retrain best algorithm on full 80% training data
            ↓
Evaluate on 20% test set → compute final metrics
            ↓
Save model to disk with joblib
```

**The comparison bar chart** on the AutoML page shows each algorithm's CV score visually, so you can see how much better the winner was and whether multiple algorithms performed similarly.

---

### 5.6 Evaluation Metrics — What They Mean

After training, we measure how accurate the model is on the unseen test set. Different metrics tell you different things.

#### Classification Metrics

Given this confusion matrix:
```
                 Predicted: Yes   Predicted: No
Actual: Yes   |  TP (True Pos)  | FN (False Neg) |
Actual: No    |  FP (False Pos) | TN (True Neg)  |
```

**Accuracy**
```
Accuracy = (TP + TN) / (TP + TN + FP + FN)
```
Percentage of all predictions that were correct.
- Example: 92% accuracy = 92 out of 100 predictions were right
- Limitation: Misleading on imbalanced datasets. If 95% of emails are not spam, a model that never predicts spam gets 95% accuracy while being useless.

**Precision**
```
Precision = TP / (TP + FP)
```
Of all the times the model said "Yes", how often was it actually "Yes"?
- Example: Of 100 emails flagged as spam, 90 were actually spam → Precision = 90%
- Important when: False positives are costly (blocking a legitimate email is bad)

**Recall (Sensitivity)**
```
Recall = TP / (TP + FN)
```
Of all the actual "Yes" cases, how many did the model catch?
- Example: Of 100 actual spam emails, the model caught 80 → Recall = 80%
- Important when: False negatives are costly (missing a cancer diagnosis is bad)

**F1 Score**
```
F1 = 2 × (Precision × Recall) / (Precision + Recall)
```
The harmonic mean of Precision and Recall. Balances both — high only when both are high.
- Example: Precision=0.9, Recall=0.8 → F1 = 2×(0.9×0.8)/(0.9+0.8) = 0.847
- Best single metric when you care about both false positives and false negatives

---

#### Regression Metrics

**R² Score (Coefficient of Determination)**
```
R² = 1 - (Sum of Squared Residuals / Total Sum of Squares)
```
Proportion of variance in the target explained by the model.
- R² = 1.0 → perfect predictions
- R² = 0.0 → model is no better than just predicting the mean every time
- R² < 0 → model is worse than predicting the mean (very bad)
- Example: R² = 0.87 means the model explains 87% of the variation in house prices

**MSE (Mean Squared Error)**
```
MSE = mean((y_actual - y_predicted)²)
```
Average of squared differences. Heavily penalizes large errors.

**MAE (Mean Absolute Error)**
```
MAE = mean(|y_actual - y_predicted|)
```
Average absolute difference. Easier to interpret (in the same units as the target).
- Example: If predicting house prices, MAE = 15,000 means predictions are off by $15,000 on average

**RMSE (Root Mean Squared Error)**
```
RMSE = √MSE
```
Square root of MSE — brings the error back to the original units (like MAE) but still penalizes large errors more.

---

### 5.7 Feature Importance — What It Is and Why It Matters

#### What is it?

Feature Importance tells you which input columns (features) had the most influence on the model's predictions. It answers the question: "What information is the model actually using to make decisions?"

**Example:**
For a loan approval model, feature importance might show:
```
Credit Score    ████████████████░░  85%
Debt-to-Income  ████████░░░░░░░░░░  42%
Employment Yrs  █████░░░░░░░░░░░░░  28%
Age             ██░░░░░░░░░░░░░░░░  12%
Zip Code        ░░░░░░░░░░░░░░░░░░   3%
```

This tells you credit score is by far the most important, and zip code barely matters.

#### How It's Computed (per algorithm)

**Tree-based models (Random Forest, Decision Tree, Gradient Boosting, XGBoost):**
Every time the tree splits on a feature, it measures how much that split reduced impurity (uncertainty). Feature importance = total reduction in impurity that feature caused, averaged across all trees.
```python
importances = model.feature_importances_  # array of values summing to 1.0
```

**Linear models (Logistic Regression, Linear Regression):**
The model's learned weights (coefficients) directly indicate feature importance. Larger absolute weight = more impact.
```python
importances = abs(model.coef_[0])  # take absolute value (negative = inverse relationship)
```

**SVM:** No built-in importance. In NeuralFlow, SVM feature importance is not displayed (returns empty).

#### Why It's Useful

1. **Understand your model** — make sure it's using sensible features (a model using "employee ID" to predict salary is memorizing, not learning)
2. **Remove irrelevant features** — can then retrain with a simpler, faster model
3. **Business insights** — which factors actually drive the outcome you care about
4. **Compliance / fairness** — check whether the model is using sensitive attributes like race or gender

---

### 5.8 Model Deployment — What It Is and Why It Matters

#### What Does "Deploying a Model" Mean?

Training a model produces a mathematical function that lives in memory (or a `.joblib` file). Deployment is the process of making that model accessible to the outside world — turning it from a local file into a live service that can receive data and return predictions from any application, any device, at any time.

**Before deployment:**
- Model is a `.joblib` file on your server
- Only Python code with access to the file can use it
- Useless for a web app, mobile app, or external system

**After deployment:**
- Model is available as a REST API endpoint: `POST /predict/{model_id}`
- Any application (web, mobile, IoT) can send an HTTP request and get a prediction back
- No Python required on the client side
- Can be called from JavaScript, Java, Swift, curl — anything that can make HTTP requests

#### REST API — What It Is

A REST API (Representational State Transfer) is a standard way for computers to communicate over HTTP. When you deploy a model as an API, you're creating a URL that accepts data as input and returns a prediction as output.

```
Client (any app)                        Server (NeuralFlow backend)
      │                                          │
      │  POST /predict/abc123                    │
      │  Body: {"age": 35, "income": 60000}     │
      ├─────────────────────────────────────────►│
      │                                          │  1. Load model from disk
      │                                          │  2. Build feature matrix
      │                                          │  3. model.predict(X)
      │                                          │  4. Return result
      │  Response: {"prediction": ["approved"],  │
      │             "probabilities": [[0.12, 0.88]]} │
      ◄─────────────────────────────────────────┤
```

#### What Happens Inside `/predict/{model_id}`

```python
# 1. Load the saved model from disk
saved = joblib.load("saved_models/abc123.joblib")
model = saved["model"]
feature_names = saved["feature_names"]   # columns the model was trained on
label_encoder = saved["label_encoder"]  # to decode numeric class back to text

# 2. Build a DataFrame from the incoming JSON
X = pd.DataFrame([{"age": 35, "income": 60000}])

# 3. One-hot encode any text inputs (same transformation as training)
X = pd.get_dummies(X)

# 4. Reindex to exact training columns (missing features = 0)
X = X.reindex(columns=feature_names, fill_value=0)

# 5. Run inference
prediction = model.predict(X)             # e.g., [1]
probabilities = model.predict_proba(X)   # e.g., [[0.12, 0.88]]

# 6. Decode prediction back to original label
result = label_encoder.inverse_transform(prediction)  # e.g., ["approved"]

# 7. Return JSON
return {"prediction": ["approved"], "probabilities": [[0.12, 0.88]]}
```

#### Why Column Reindexing Is Critical

The model was trained on specific feature columns in a specific order. When a new prediction request arrives, the incoming data might:
- Have columns in a different order
- Be missing some columns (feature not provided)
- Have new one-hot encoded columns that weren't in training

`X.reindex(columns=feature_names, fill_value=0)` solves this by:
- Reordering columns to match training order exactly
- Inserting missing columns with value 0 (treat as "not present")
- Dropping any columns that weren't in training

Without this step, the model would silently give wrong predictions because column positions wouldn't align.

#### The Test Prediction Panel

NeuralFlow's Deploy page includes a live testing panel that lets you test the deployed model directly in the browser — no external tools needed. It:
1. Reads the feature names from the deployed model
2. Shows an input field for each feature
3. When you click "Run Prediction", it calls `POST /predict/{id}` with your values
4. Displays the prediction result and class probabilities instantly

This is equivalent to what developers would do with Postman or curl, but built directly into the UI.

---

### 5.9 Feature Importance vs Model Evaluation — The Difference

| | Model Evaluation | Feature Importance |
|---|---|---|
| **Question answered** | "How accurate is the model overall?" | "Which inputs drive the predictions?" |
| **Measures** | Accuracy, F1, R², etc. | Importance score per feature column |
| **Computed on** | Test set predictions vs actual values | Internal model structure (weights/splits) |
| **Used for** | Deciding if model is good enough to deploy | Understanding, debugging, simplifying the model |
| **Example insight** | "Model is 94% accurate" | "Age column drives 40% of predictions" |

---

### 5.10 The Complete ML Flow — End to End

Here is how all the concepts connect together in a single run through NeuralFlow:

```
1. USER UPLOADS "customer_churn.csv"
   - 10,000 rows, 15 columns
   - Target: "Churned" (Yes / No)

2. PREPROCESSING
   - Missing values in "Tenure" column → filled with median
   - "Contract_Type" column has text → one-hot encoded into 3 binary columns
   - "MonthlyCharges" ranges 20–120, "TotalCharges" ranges 100–8000 → StandardScaler
   - Result: 10,000 rows, 18 columns, all numeric, no missing values

3. MODEL TRAINING (Random Forest selected)
   - X = 17 feature columns, y = "Churned" column
   - Task auto-detected: Classification (2 unique values)
   - Label-encode y: No→0, Yes→1
   - Split: 8,000 train / 2,000 test
   - Train RandomForestClassifier(n_estimators=100)
   - 100 trees each trained on random subsets
   - Test predictions computed: accuracy=0.89, F1=0.87
   - Model saved to saved_models/uuid.joblib

4. AUTOML (if used instead)
   - Tests Random Forest → CV: 0.89
   - Tests Logistic Regression → CV: 0.82
   - Tests Gradient Boosting → CV: 0.91  ← WINNER
   - Tests Decision Tree → CV: 0.79
   - Retrains Gradient Boosting on full training data
   - Saves best model

5. MODEL EVALUATION
   - Load model → predict on test set
   - Accuracy: 89%, Precision: 88%, Recall: 86%, F1: 87%
   - These metrics are stored and displayed in the UI

6. FEATURE IMPORTANCE
   - Contract_Type_Month-to-month: 24%
   - Tenure: 19%
   - MonthlyCharges: 15%
   - TotalCharges: 12%
   - TechSupport_No: 8%
   - ... (remaining 13 features share 22%)

7. DEPLOYMENT
   - Model deployed to POST /predict/{model_id}
   - External app sends: {"Tenure": 12, "MonthlyCharges": 65, ...}
   - Model returns: {"prediction": ["Yes"], "probabilities": [[0.21, 0.79]]}
   - 79% probability this customer will churn
   - Business can act: offer discount, proactive retention call
```

---

## 6. API Reference

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Health check |
| POST | `/datasets/upload` | Upload a dataset file |
| GET | `/datasets` | List all datasets |
| GET | `/datasets/{id}` | Get a dataset by ID |
| GET | `/datasets/{id}/columns` | Get column names from a dataset |
| POST | `/preprocess` | Start a preprocessing job |
| POST | `/train` | Start a training or AutoML job |
| GET | `/train/{id}/status` | Poll job status |
| GET | `/train/{id}/logs` | Get job logs |
| GET | `/models` | List all trained models |
| GET | `/models/{id}/evaluate` | Get model metrics |
| GET | `/models/{id}/feature-importance` | Get feature importance scores |
| POST | `/models/{id}/deploy` | Deploy a model as an API |
| POST | `/predict/{id}` | Run live prediction on a deployed model |
| GET | `/projects` | List all projects |
| POST | `/projects` | Create a new project |
| GET | `/projects/{id}` | Get a project by ID |
| PUT | `/projects/{id}` | Update a project |
| DELETE | `/projects/{id}` | Delete a project |
| GET | `/projects/{id}/datasets` | List datasets in a project |
| GET | `/projects/{id}/models` | List models in a project |
| POST | `/reports/generate` | Generate a full dataset + model report |
| GET | `/settings` | Get platform settings |
| POST | `/settings` | Save platform settings |

---

## 6. Key Architectural Patterns

### 6.1 Project Context (localStorage)
When a project is opened, `{ id, name }` is stored in `localStorage`. Every workflow page reads this on mount, scopes its API calls to that project, and shows a dismissible context banner. This is a lightweight state-sharing pattern that works across page navigations without a global state manager.

### 6.2 Async Job System
Training and preprocessing are CPU-bound, long-running tasks. The backend immediately returns a `job_id` and runs the actual work in a `ThreadPoolExecutor` via `asyncio.run_in_executor`. The frontend polls status/logs every second. This prevents HTTP timeouts and keeps the UI responsive.

### 6.3 Model Serialization
Trained models are saved with `joblib.dump()` as `.joblib` files containing:
- The fitted sklearn model object
- Feature column names (for input alignment at prediction time)
- LabelEncoder (for decoding numeric class predictions back to original labels)
- Task type (`classification` or `regression`)

At prediction time, the model is loaded with `joblib.load()` and the feature matrix is reindexed to match training columns exactly.

### 6.4 Auth Utility (`apiFetch`)
All frontend API calls go through `src/lib/apiFetch.ts`, which:
- Prepends the API base URL (from `NEXT_PUBLIC_API_BASE_URL` env var)
- Attaches `Authorization: Bearer {key}` if `NEXT_PUBLIC_API_KEY` is set
- Falls back gracefully — if no API key is configured, auth is fully disabled

Backend auth is controlled by the `API_KEY` environment variable. If not set, all endpoints are public (suitable for local development).

---

## 7. Project Structure

```
AILowCodeNoCode/
├── backend/
│   ├── main.py              # All API endpoints + ML logic
│   ├── database.py          # SQLAlchemy setup (future use)
│   ├── requirements.txt     # Python dependencies
│   ├── .env.example         # Environment variable template
│   ├── db.json              # Persistent metadata store (auto-created)
│   ├── uploads/             # Uploaded and preprocessed dataset files
│   └── saved_models/        # Trained .joblib model files
│
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Dashboard
│   │   ├── projects/page.tsx           # Project management
│   │   ├── dataset-upload/page.tsx     # File upload + preview
│   │   ├── data-preprocessing/page.tsx # Preprocessing config
│   │   ├── model-training/page.tsx     # Manual training
│   │   ├── automl/page.tsx             # AutoML with comparison
│   │   ├── model-evaluation/page.tsx   # Metrics viewer
│   │   ├── feature-importance/page.tsx # Feature chart
│   │   ├── deploy-model/page.tsx       # Deploy + test prediction
│   │   ├── reports/page.tsx            # Full dataset + model report
│   │   ├── settings/page.tsx           # User + platform settings
│   │   ├── help/page.tsx               # Documentation
│   │   └── globals.css                 # Global styles
│   │
│   ├── components/
│   │   ├── Layout.tsx       # Wrapper: Sidebar + Navbar + main content
│   │   ├── Sidebar.tsx      # Collapsible navigation with active state
│   │   ├── Navbar.tsx       # Top bar with search, theme toggle, user
│   │   ├── Dashboard.tsx    # Dashboard stats, charts, quick start
│   │   └── Logo.tsx         # Brand logo component
│   │
│   └── lib/
│       └── apiFetch.ts      # Centralized fetch utility (auth + base URL)
│
├── package.json
└── tsconfig.json
```

---

## 8. How to Run the Project

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Frontend
```bash
npm install
npm run dev
```

Frontend runs on `http://localhost:3000`, backend on `http://localhost:8000`.

### Environment Variables (optional)

**Backend** — create `backend/.env`:
```
API_KEY=your-secret-key        # Optional: enables API key auth
```

**Frontend** — create `.env.local`:
```
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
NEXT_PUBLIC_API_KEY=your-secret-key   # Must match backend API_KEY if set
```

---

## 9. Summary of Implemented vs Pending

| Feature | Status | Notes |
|---|---|---|
| Project management (CRUD) | Implemented | Full create, list, open, delete with context scoping |
| Dataset upload (CSV/Excel/JSON) | Implemented | With live 5-row preview |
| Real pandas preprocessing | Implemented | All 5 steps, creates new dataset |
| Manual model training | Implemented | Real sklearn, 7 algorithms, target column selector |
| AutoML | Implemented | CV comparison of all algorithms, best model selected |
| Model evaluation (real metrics) | Implemented | Accuracy/Precision/Recall/F1 or R²/MSE/MAE/RMSE |
| Feature importance (real) | Implemented | Tree importances or linear coefficients |
| Model deployment | Implemented | `/predict/{id}` with joblib loading |
| Live prediction testing | Implemented | Feature input panel on Deploy page |
| Full reports | Implemented | Dataset stats + model metrics + feature importance |
| JSON persistence | Implemented | `db.json` — survives server restarts |
| Optional API key auth | Implemented | `API_KEY` env var, bypassed if not set |
| Real database (PostgreSQL) | Pending | `database.py` has SQLAlchemy setup, not yet wired |
| User authentication (login/signup) | Pending | No user accounts yet |
| Real-time collaboration | Pending | Single-user only |
| Model versioning | Pending | No version history per model |
| Data visualization / EDA | Pending | No exploratory charts for uploaded datasets |

---

*Report generated for NeuralFlow — No-Code AI/ML Platform*  
*Project by: Mushu555*
