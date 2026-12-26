<div align="center">

# 🛡️ UPI Fraud Shield

**Real-Time UPI Transaction Fraud Detection & Security Analytics Platform**

A full-stack machine learning web application combining a **Random Forest Classifier** with an **explainable behavioral risk scorecard** to classify UPI transactions as `SAFE`, `SUSPICIOUS`, or `FRAUD` in real time.

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/scikit--learn-F7931E?style=for-the-badge&logo=scikitlearn&logoColor=white" alt="scikit-learn" />
</p>

<p align="center">
  <a href="#-key-features">Features</a> •
  <a href="#-architecture">Architecture</a> •
  <a href="#-hybrid-fraud-scoring-engine">ML Engine</a> •
  <a href="#-api-reference">API Reference</a> •
  <a href="#-quick-start">Quick Start</a> •
  <a href="#-project-structure">Structure</a>
</p>

</div>

---

## ✨ Overview

Unified Payments Interface (UPI) transactions happen instantaneously—meaning fraud detection must be both **fast** and **interpretable**. **UPI Fraud Shield** pairs a balanced `RandomForestClassifier` trained on UPI transaction patterns with an explicit rule-based behavioral scorecard so every prediction comes with a **risk probability score** and **human-readable explanations**.

Users can register securely with JWT authentication, analyze individual transactions, upload a custom CSV to compile a personalized model profile, and monitor their fraud history through an interactive dark-themed analytics dashboard.

---

## 🚀 Key Features

- **Hybrid ML + Rule-Based Detection** — Combines a scikit-learn Random Forest model with weighted behavioral heuristics for responsive, explainable risk scoring.
- **Three-Tier Risk Classification** — Flags transactions as **`SAFE`**, **`SUSPICIOUS`**, or **`FRAUD`** alongside exact reasons (unusual hour, weekend anomaly, high frequency, location mismatch, new device, high-risk merchant).
- **Personalized Model Training** — Authenticated users can upload a custom CSV file (sample `personal_history.csv` included) to compile a per-user `.pkl` model and view live evaluation metrics.
- **Live Model Evaluation Metrics** — Displays **Accuracy**, **Precision**, **Recall**, **F1 Score**, **ROC AUC**, and **Confusion Matrix** directly in the UI.
- **Interactive Analytics Dashboard** — Visualizes safe vs. fraud distribution (donut chart), recent transaction risk trend (line chart), fraud cases by amount tier (bar chart), and recent check history using Recharts.
- **Secure Authentication** — OAuth2 password flow with `bcrypt` password hashing and `HS256` JWT bearer tokens backed by SQLite + SQLAlchemy.
- **Modern Glassmorphic UI** — Responsive dark-mode React interface built with Tailwind CSS v4 and Lucide icons.

---

## 🏗️ Architecture

```mermaid
flowchart LR
    subgraph Client["Frontend (React + Vite)"]
        UI["Pages: Home / About / Detect / Dashboard / Login"]
        Charts["Recharts Visualizations"]
    end

    subgraph API["Backend (FastAPI)"]
        Auth["JWT + bcrypt Auth"]
        Routes["REST Endpoints"]
        ML["Hybrid ML Engine"]
        RF["Random Forest + StandardScaler"]
        Rules["Behavioral Risk Scorecard"]
    end

    subgraph Storage["Local Persistence"]
        DB[("SQLite (sql_app.db)")]
        PKL["Model Artifacts (.pkl)"]
        CSV["upi_transactions_2024.csv"]
    end

    UI <-->|"Axios + Bearer JWT"| Routes
    UI --> Charts
    Routes --> Auth
    Routes --> ML
    Auth <--> DB
    Routes <--> DB
    ML --> RF
    ML --> Rules
    RF <--> PKL
    CSV --> ML
```

---

## 🧠 Hybrid Fraud Scoring Engine

The prediction engine (`backend/ml.py`) uses **7 transaction and behavioral features**:

| Feature | Type | Description |
| :--- | :--- | :--- |
| `amount` | Float | Transaction amount |
| `hour` | Int (0–23) | Hour extracted from transaction timestamp |
| `is_weekend` | Binary (0/1) | Whether the transaction falls on Saturday or Sunday |
| `transaction_frequency` | Int | Number of transactions in the last 24 hours |
| `location` | Binary (0/1) | `0` = Same location, `1` = Different location |
| `device` | Binary (0/1) | `0` = Recognized device, `1` = New/unknown device |
| `receiver_type_encoded` | Int (0–2) | `0` = Individual/Merchant, `1` = New Payee, `2` = Suspicious Merchant |

### Model Configuration
- **Dataset**: `upi_transactions_2024.csv` (250,000 transaction records; graceful synthetic fallback if absent)
- **Scaling**: `StandardScaler` with stratified 80/20 train-test split
- **Classifier**: `RandomForestClassifier(n_estimators=50, max_depth=5, class_weight="balanced", random_state=42)`

### Behavioral Risk Scorecard (Max Risk = `6.0`)

| Risk Rule | Condition | Weight |
| :--- | :--- | :---: |
| Unusual Time | `hour < 6` or `hour > 22` | `+1.0` |
| Weekend Anomaly | `is_weekend == 1` | `+0.5` |
| High Frequency | `transaction_frequency > 5` | `+1.0` |
| Location Mismatch | `location == 1` | `+1.0` |
| Unrecognized Device | `device == 1` | `+1.0` |
| New Payee | `receiver_type == "New Payee"` | `+0.5` |
| High-Risk Merchant | `receiver_type == "Suspicious Merchant"` | `+1.5` |

### Final Risk Probability Formula

```text
fraud_weight = risk_score / 6.0
probability  = clamp((ml_prob × 0.3) + (fraud_weight × 0.7), 0.01, 0.97)
```

| Probability Range | Status | Prediction Label |
| :--- | :---: | :---: |
| `< 0.40` | `SAFE` | `Safe` |
| `0.40 – 0.64` | `SUSPICIOUS` | `Safe` |
| `≥ 0.65` | `FRAUD` | `Fraud` |

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, React Router DOM v7, Recharts v3, Axios, Lucide React |
| **Backend** | FastAPI, Uvicorn, Pydantic, SQLAlchemy, Python-Multipart |
| **Machine Learning** | scikit-learn, Pandas, NumPy, Joblib, imbalanced-learn |
| **Auth & Database** | SQLite, `python-jose` (JWT / HS256), `passlib` (`bcrypt`) |

---

## 📡 API Reference

Once running, interactive Swagger docs are available at **`http://localhost:8000/docs`**.

| Method | Endpoint | Auth | Description |
| :---: | :--- | :---: | :--- |
| `POST` | `/register` | Public | Create a new user account |
| `POST` | `/token` | Public | Authenticate (OAuth2 form) and receive a JWT access token |
| `POST` | `/train-global` | Public | Status endpoint confirming global model availability |
| `POST` | `/train-user` | Bearer JWT | Compile a personalized model (accepts optional `.csv` upload) |
| `POST` | `/predict` | Bearer JWT | Run hybrid fraud detection and log the result to user history |
| `GET` | `/metrics` | Public | Retrieve latest model evaluation metrics and confusion matrix |
| `GET` | `/history` | Bearer JWT | Fetch the authenticated user's transaction check history |

### Sample `/predict` Request

```json
{
  "amount": 15000,
  "transaction_date": "2026-12-26",
  "transaction_time": "02:30",
  "transaction_frequency": 8,
  "location": 1,
  "device": 1,
  "receiver_type": "Suspicious Merchant"
}
```

### Sample `/predict` Response

```json
{
  "prediction": "Fraud",
  "probability": 0.94,
  "status": "FRAUD",
  "explanations": [
    "Transaction at unusual time (02:30)",
    "High transaction frequency detected locally",
    "Geographic location mismatch detected",
    "New unrecognized device signature",
    "Receiver flagged as historical high-risk merchant"
  ]
}
```

---

## 📂 Project Structure

```text
upi_indi/
├── backend/
│   ├── auth.py               # JWT token creation, verification & bcrypt hashing
│   ├── database.py           # SQLAlchemy SQLite engine & session factory
│   ├── fix_db.py             # Utility script to migrate legacy transaction_type labels
│   ├── main.py               # FastAPI app, CORS & REST API routes
│   ├── ml.py                 # Random Forest pipeline & hybrid risk scorecard
│   ├── models.py             # SQLAlchemy ORM models (User, TransactionHistory)
│   ├── requirements.txt      # Python dependencies
│   └── schemas.py            # Pydantic request/response schemas
├── frontend/
│   ├── public/               # Static assets & icons
│   ├── src/
│   │   ├── components/       # Charts.jsx, GlassCard.jsx, Navbar.jsx
│   │   ├── pages/            # Home, About, DetectFraud, Dashboard, Login
│   │   ├── App.jsx           # Application routing & layout
│   │   ├── index.css         # Tailwind v4 & custom glass/neon styles
│   │   └── main.jsx          # React entry point
│   ├── package.json
│   └── vite.config.js
├── personal_history.csv      # Sample CSV (200 rows) for testing personalized training
├── .gitignore
└── README.md
```

---

## ⚡ Quick Start

### Prerequisites
- **Python 3.10+**
- **Node.js 18+** & **npm**

### 1. Clone the Repository

```bash
git clone https://github.com/Anisha1-AI/upi-fraud-shield.git
cd upi-fraud-shield
```

### 2. Start the Backend (FastAPI)

**Windows (PowerShell):**
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload
```

**macOS / Linux:**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

> **Dataset Note:** Place `upi_transactions_2024.csv` inside `backend/` (or the project root) to train on the full 250,000-row dataset. If omitted, `ml.py` automatically falls back to generated synthetic data so you can run and test immediately.

The API will be live at **`http://localhost:8000`** (docs at `/docs`).

### 3. Start the Frontend (React + Vite)

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The web app will be live at **`http://localhost:5173`**.

---

## 📄 Sample CSV Format (`personal_history.csv`)

To test personalized model training from the **Detect Fraud** page, upload `personal_history.csv` or any CSV matching these columns:

```csv
amount (INR),hour_of_day,is_weekend,merchant_category,device_type,sender_state,fraud_flag
93.85,16,1,Grocery,Android,Delhi,0
602.02,12,0,Grocery,Android,Delhi,0
```

---

## 🔒 Security Note

Before deploying this project to production:
- Move `SECRET_KEY` in `backend/auth.py` to an environment variable rather than keeping a hardcoded development key.
- Restrict `allow_origins` in `backend/main.py` CORS middleware to your deployed frontend domain.
- Replace SQLite with a managed database (e.g., PostgreSQL) for concurrent production workloads.

---

## 🗺️ Roadmap

- [ ] Move secrets & API base URL into `.env` configuration files
- [ ] Fully incorporate uploaded CSV features into personalized retraining
- [ ] Add SHAP / feature-importance charts for deeper ML explainability
- [ ] Containerize with Docker & Docker Compose
- [ ] Add automated unit and API integration tests

---

## 👩‍💻 Author

**Anisha Majumdar** — [@Anisha1-AI](https://github.com/Anisha1-AI)

<div align="center">

<sub>⭐ If you find this project helpful, consider giving it a star!</sub>

</div>
