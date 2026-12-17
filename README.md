<div align="center">

# NetPulse AI

### See network risk sooner. Understand what is changing.

An end-to-end network tower monitoring project that combines interactive dashboards, Random Forest outage-risk estimates, trend analysis, anomaly alerts, and incident workflows.

<br>

![Java 21](https://img.shields.io/badge/Java-21-ED8B00?logo=openjdk&logoColor=white)
![Spring Boot 4.2](https://img.shields.io/badge/Spring%20Boot-4.2-6DB33F?logo=springboot&logoColor=white)
![Python 3.12](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/Python%20services-FastAPI-009688?logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/UI-React-149ECA?logo=react&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-4169E1?logo=postgresql&logoColor=white)

[Features](#what-you-can-do) · [Architecture](#how-it-works) · [Run locally](#run-it-locally) · [API](#api-at-a-glance)

</div>

---

## What is NetPulse AI?

NetPulse AI is a local-development network monitoring application for a fleet of network towers. It generates telemetry, stores tower history, estimates outage risk, spots unusual readings, and gives operators a place to investigate alerts and incidents.

The application brings together a React dashboard, a Spring Boot API, PostgreSQL, and two independent Python services: one for Random Forest predictions and one for time-series trend and anomaly analysis.

> **Scope note:** The current project uses backend-generated simulated telemetry. It is not connected to carrier equipment or a live network operations platform.

## What you can do

| Area | What it provides |
|---|---|
| **Fleet dashboard** | At-a-glance tower health, metrics, predictions, alerts, and incidents |
| **Tower monitoring** | Search and filter towers, inspect current readings, and open detailed history |
| **Outage-risk estimate** | Random Forest outage class, probability, and risk level |
| **Trend context** | 15-minute and 1-hour metric direction, changes, and short-horizon estimates on Tower Details |
| **Anomaly detection** | Flags readings that differ from recent history and can create an anomaly alert |
| **Alert operations** | Review, acknowledge, and resolve alerts |
| **Incident workflow** | Track incidents, their status, related alerts, and generated reports |
| **AI-assisted reports** | Request and review technical incident reports using Google Gemini |

### Keep the signals clear

- **Random Forest** supplies the application's outage probability and risk classification.
- **Trend analysis** describes how selected metrics are changing and estimates near-term metric values.
- **Isolation Forest** identifies readings that look unusual relative to recent data. An anomaly is a reason to investigate, **not** an outage probability.
- The backend creates a deduplicated anomaly alert when at least **two of the latest three readings** are flagged. Anomaly alerts do not automatically create incidents.
- Trend and anomaly signals do **not** modify or combine with the Random Forest probability.
- Historical incident comparisons are heuristic context based on system-generated incidents, not confirmed outage labels.

## How it works

```mermaid
flowchart LR
    subgraph Web["Operator interface"]
        UI["React + Vite dashboard"]
    end

    subgraph Core["NetPulse application"]
        API["Spring Boot REST API"]
        DB[("PostgreSQL")]
        SIM["Telemetry simulator<br/>every 50 seconds"]
        RULES["Operational rule engine"]
        ALERTS["Alerts and incidents"]
    end

    subgraph Intelligence["Python analysis services"]
        RF["FastAPI ML service<br/>Random Forest"]
        TA["FastAPI trend service<br/>trends + Isolation Forest"]
    end

    GEMINI["Google Gemini API"]

    UI <-->|"REST / JSON"| API
    SIM -->|"metrics and prediction requests"| API
    API <-->|"save and retrieve history"| DB
    API <-->|"current metrics"| RF
    API -->|"ordered metric history"| TA
    RF -->|"outage class, probability, risk"| API
    TA -->|"trend, estimates, anomaly result"| API
    API --> RULES --> ALERTS
    ALERTS --> DB
    API -->|"on-demand report request"| GEMINI
    GEMINI -->|"report text"| API
```

### Monitoring and trend timing

1. Spring Boot generates simulated tower metrics every **50 seconds** and stores them in PostgreSQL.
2. The ML service evaluates the current feature values and returns a Random Forest outage estimate.
3. Spring Boot applies operational rules and manages resulting alerts and incidents.
4. Every **five minutes**, Spring Boot refreshes trend analysis for active towers using recent, ordered metric history. The Tower Details endpoint can also request a fresh analysis.
5. The trend service analyzes **15-minute** and **1-hour** windows, estimates selected metrics up to 15 minutes ahead when enough history exists, and checks for anomalies.

Allow at least 15 minutes of collected telemetry for a useful short-term window and around an hour for full context. Forecasts require sufficient sample count and coverage; early results can show insufficient data.

## What is analyzed?

The trend service evaluates latency, jitter, packet loss, throughput, CPU usage, memory usage, and temperature. The Random Forest request also includes alarm count.

| Signal | How to interpret it |
|---|---|
| **Metric direction** | Improving, stable, degrading, or not enough data over the configured windows |
| **Metric estimate** | A short-horizon linear-regression estimate, shown only when there is enough history |
| **Anomaly result** | Isolation Forest assessment of unusual recent readings; not a probability |
| **Outage probability** | Random Forest model estimate; depends on model and training-data quality |

## Project components

| Component | Directory | Responsibility |
|---|---|---|
| Web application | [`network-monitoring-frontend/`](./network-monitoring-frontend/) | React monitoring UI, charts, tower details, alerts, incidents, and reports |
| Backend API | [`network-monitoring-backend/`](./network-monitoring-backend/) | Spring Boot orchestration, persistence, monitoring rules, and REST endpoints |
| ML service | [`ml-service/`](./ml-service/) | FastAPI inference using the serialized Random Forest model |
| Trend service | [`trend-analysis-service/`](./trend-analysis-service/) | FastAPI trend calculations, metric estimates, and Isolation Forest checks |
| Database | PostgreSQL | Tower telemetry, predictions, alerts, incidents, reports, and latest trend snapshots |

## Technology

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite, Material UI, React Router, Axios, Recharts |
| Backend | Java 21, Spring Boot 4.2, Spring Web MVC, Spring Data JPA, Hibernate |
| Data store | PostgreSQL |
| Outage inference | Python, FastAPI, scikit-learn, pandas, NumPy, Joblib |
| Trend analysis | Python, FastAPI, NumPy, scikit-learn Isolation Forest |
| Incident reports | Google Gemini API, requested on demand |

## Run it locally

### Prerequisites

- JDK 21
- Maven 3.9+
- PostgreSQL
- Python 3.12 recommended
- Node.js and npm
- A Google Gemini API key (used by the backend for incident reports)

The example commands below use **Windows PowerShell** and assume you are in the repository root.

### 1. Create the database

Start PostgreSQL, then create the application database:

```sql
CREATE DATABASE network_monitoring_db;
```

The database URL, username, password environment variable, and service URL are configured in [`application.properties`](./network-monitoring-backend/src/main/resources/application.properties).

### 2. Start the ML service

Open a terminal for the ML service:

```powershell
cd .\ml-service
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -r requirements.txt scikit-learn==1.9.1
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

The saved model was serialized with scikit-learn 1.9.1. Check the service at <http://127.0.0.1:8000/health>; interactive API docs are at <http://127.0.0.1:8000/docs>.

### 3. Start the trend-analysis service

Open another terminal:

```powershell
cd .\trend-analysis-service
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8001
```

Health check: <http://127.0.0.1:8001/health> · API docs: <http://127.0.0.1:8001/docs>

### 4. Start Spring Boot

Open a backend terminal. Set your own database password and Gemini API key in that terminal:

```powershell
$env:DB_PASSWORD = "YOUR_POSTGRES_PASSWORD"
$env:GEMINI_API_KEY = "YOUR_GEMINI_API_KEY"
cd .\network-monitoring-backend
mvn spring-boot:run
```

The API listens on <http://localhost:8080>. Keep credentials out of source control. The trend service defaults to `http://localhost:8001`; override it with `TREND_ANALYSIS_SERVICE_URL` if needed.

### 5. Start the frontend

Open another terminal:

```powershell
cd .\network-monitoring-frontend
npm ci
npm run dev
```

Open <http://localhost:5173>, go to **Towers**, and open a tower to view its metrics, prediction history, and trend context.

### Start-up checklist

Start each dependency before the application that calls it:

1. PostgreSQL
2. ML service (`8000`)
3. Trend-analysis service (`8001`)
4. Spring Boot backend (`8080`)
5. React frontend (`5173`)

The Python commands run the virtual environment's interpreter directly, so PowerShell script activation is not required.

## API at a glance

The frontend talks to Spring Boot at `http://localhost:8080/api/v1`. Python services are called by the backend; the frontend does not call them directly.

| Service | Method | Endpoint | Purpose |
|---|---|---|---|
| Backend | `GET` | `/towers` | List towers |
| Backend | `GET` | `/towers/{towerId}` | Get tower details |
| Backend | `GET` | `/towers/{towerId}/trend-analysis` | Get trend, anomaly, estimate, and historical-match context |
| Backend | `GET` | `/metrics/tower/{towerId}` | Get a tower's metric history |
| Backend | `GET` | `/predictions/tower/{towerId}/history` | Get prediction history |
| Backend | `GET` | `/alerts` | List alerts |
| Backend | `GET` | `/incidents` | List incidents |
| Backend | `POST` | `/reports/generate/{incidentId}` | Generate and save an incident report |
| ML service | `GET` | `/health` | Check ML service health |
| ML service | `POST` | `/api/v1/predictions/` | Predict outage class, probability, and risk |
| Trend service | `GET` | `/health` | Check trend service health |
| Trend service | `POST` | `/api/v1/trend-analysis/analyze` | Analyze ordered metric samples |

The Spring Boot API has additional endpoints for tower filtering, alert actions, incident status, and report history. Explore the complete contracts at each FastAPI `/docs` URL and in the backend controllers.

## Repository layout

```text
.
├── ml-service/
│   ├── app/                         # Prediction API and inference
│   ├── app/models/                  # Serialized Random Forest model
│   └── requirements.txt
├── network-monitoring-backend/
│   └── src/main/java/               # REST API, scheduling, services, JPA
├── network-monitoring-frontend/
│   └── src/                         # React pages, components, API client
├── trend-analysis-service/
│   ├── app/                         # Trend API, schemas, analysis engine
│   ├── tests/                       # Trend-analysis tests
│   └── requirements.txt
└── README.md
```

## Important limitations

- Telemetry is simulated; results do not describe a live carrier network.
- The Random Forest probability is a model output, not a guarantee of an outage.
- The anomaly result measures unusualness, not outage probability.
- Trend estimates are short-horizon statistical estimates, not guaranteed forecasts.
- Historical incident matches are based on system-generated incident data and are not independently confirmed outage labels.
- The trend engine and Random Forest remain separate; no combined outage probability is currently calculated.

## Troubleshooting

| Issue | What to check |
|---|---|
| Backend cannot connect to PostgreSQL | Confirm PostgreSQL is running, the database exists, and `DB_PASSWORD` is correct |
| Backend cannot reach the ML service | Check that the ML service is running and <http://127.0.0.1:8000/health> responds |
| Backend cannot reach trend analysis | Check that the trend service is running and <http://127.0.0.1:8001/health> responds; verify `TREND_ANALYSIS_SERVICE_URL` |
| Model fails to load | Confirm `ml-service/app/models/outage_model.pkl` exists and scikit-learn 1.9.1 is installed |
| PowerShell refuses virtual-environment activation | Use the direct `.\.venv\Scripts\python.exe` commands above; activation is optional |
| Trends show insufficient history | Keep the simulator running; analysis needs enough time-spaced samples |
| Gemini report generation fails | Verify `GEMINI_API_KEY` is set in the backend process and the key is valid |
| Frontend cannot reach the API | Confirm Spring Boot is listening on port 8080 |

## More documentation

- [Backend guide](./network-monitoring-backend/README.md)
- [Frontend guide](./network-monitoring-frontend/README.md)
- [ML service guide](./ml-service/README.md)
- [Trend-analysis service guide](./trend-analysis-service/README.md)
