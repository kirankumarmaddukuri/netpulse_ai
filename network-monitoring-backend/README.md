# AI-Powered Network Monitoring, Outage Prediction & Intelligent Incident Reporting

A backend service that simulates network telemetry, stores metrics, predicts outage risk with a Python machine-learning service, evaluates operational rules, manages alerts and incidents, and generates AI-assisted incident reports using Google Gemini.

## 1. What the Backend Does

The Spring Boot application acts as the central orchestrator and system of record. It:

- Simulates and receives network metrics for monitored towers.
- Persists metrics, predictions, alerts, incidents, actions, and report history in PostgreSQL.
- Calls a Python FastAPI service for Random Forest outage inference.
- Calls a separate FastAPI trend-analysis service with bounded historical metric samples.
- Persists the latest trend results and creates deduplicated anomaly alerts without changing Random Forest predictions.
- Applies deterministic alert rules to metric and prediction values.
- Groups related alerts into incidents and tracks their lifecycle.
- Calls Gemini when an incident report is explicitly requested.
- Exposes REST APIs for the React frontend.

The monitoring scheduler generates synthetic metrics every 50 seconds. A separate scheduler analyzes active towers every five minutes; the frontend also requests current trend analysis from the tower-details page.

**Communication architecture:** This implementation uses neither Server-Sent Events (SSE) nor WebSockets.

## 2. Technology Stack

| Area | Technology |
|---|---|
| Backend | Java 21, Spring Boot 4.2.0, Spring Web MVC |
| Persistence | Spring Data JPA, Hibernate, PostgreSQL 17 |
| ML Inference | Python, FastAPI, scikit-learn, serialized Random Forest model (`.pkl`) |
| Generative AI | Google Gemini API (`gemini-3.5-flash-lite`) |
| Build | Maven |
| Frontend Integration | REST/JSON, Axios, React, Vite |

## 3. High-Level Architecture

```text
                 MonitoringScheduler
                   (Every 5 Seconds)
                          |
                          v
                  NetworkSimulator
                          |
                          v
                    NetworkMetric
                          |
                          v
                     MetricService
                          |
                          v
                      PostgreSQL
                          |
                          v
                  PredictionService
                          |
                          v
                   MLServiceClient
                          |
                          v
              Python FastAPI Service
                          |
                          v
                Random Forest Model
                          |
                          v
                  OutagePrediction
                          |
                          v
                      PostgreSQL
                          |
                          v
                       RuleEngine
                          |
                          v
                      AlertService
                          |
                          v
                     IncidentService
                          |
                          v
                  GeminiService
                 (On Report Request)
                          |
                          v
                     Gemini API
                          |
                          v
                     ReportService
                          |
                          v
                      PostgreSQL


             React Frontend
                    |
                    | REST APIs (Polling)
                    |
                    v
             Spring Boot Backend
```

### Architectural Responsibilities

- **Spring Boot:** Owns persistence, orchestration, operational rules, and business workflows.
- **Python FastAPI:** Handles machine-learning inference only.
- **Random Forest:** Predicts network outage probability and risk level.
- **Google Gemini:** Generates technical incident reports, not reports on every telemetry cycle.
- **PostgreSQL:** Stores application data and report history.
- **React:** Provides the monitoring dashboard and operational interface.

## 4. Prerequisites

Install the following before starting:

- JDK 21
- Maven, or use the repository Maven Wrapper if present
- PostgreSQL 17
- Python 3.10+ (use the version supported by the ML service's pinned dependencies)
- Git
- IntelliJ IDEA or another Java IDE

You will also need:

- Backend repository
- ML service source code
- Trained model file
- PostgreSQL credentials
- Google Gemini API key

Obtain repository URLs and shared files from the project team. They are intentionally not guessed in this guide.

## 5. Get the Source Code

Clone the backend repository using the URL supplied by your team:

```bash
git clone <BACKEND_REPOSITORY_URL>
cd <BACKEND_REPOSITORY_FOLDER>
```

If the ML service is maintained in a separate repository, clone it separately:

```bash
git clone <ML_SERVICE_REPOSITORY_URL>
```

Do not commit passwords, API keys, virtual environments, model artifacts excluded by team policy, or local IDE configuration.

## 6. Configure PostgreSQL

1. Start PostgreSQL.
2. Connect using pgAdmin or `psql` with a database administrator account.
3. Create the application database:

```sql
CREATE DATABASE network_monitoring_db;
```

4. Note the database username and password.

The example configuration assumes the local PostgreSQL username is `postgres`.

5. The application currently uses Hibernate schema update (`ddl-auto=update`) in the development setup.

For shared or production environments, use a controlled migration strategy and review schema changes before deployment.

## 7. Configure the Spring Boot Backend

Open:

`src/main/resources/application.properties`

Configure the local values:

```properties
spring.application.name=network-monitoring-backend

spring.datasource.url=jdbc:postgresql://localhost:5432/network_monitoring_db
spring.datasource.username=postgres
spring.datasource.password=${DB_PASSWORD}

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
spring.jpa.open-in-view=false

server.port=8080

gemini.api.key=${GEMINI_API_KEY}
gemini.api.base-url=https://generativelanguage.googleapis.com
gemini.api.model=gemini-3.5-flash-lite
```

Set `DB_PASSWORD` in the environment or your IDE run configuration. For the
current PowerShell terminal:

```powershell
$env:DB_PASSWORD = "YOUR_POSTGRES_PASSWORD"
```

Do not store your database password in `application.properties`.

Do not put the Gemini API key directly in this file.

### Set the Gemini API Key on Windows

In PowerShell, set a user environment variable using your own newly created key:

```powershell
[Environment]::SetEnvironmentVariable(
    "GEMINI_API_KEY",
    "YOUR_GEMINI_API_KEY",
    "User"
)
```

Close and reopen IntelliJ or the terminal after setting a user-level variable so the process can inherit it.

Alternatively, configure it in IntelliJ:

1. Open **Run → Edit Configurations**.
2. Select the Spring Boot application.
3. Add the following under Environment Variables:

```text
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

**Security precautions:**

- Never paste the key into source code.
- Never include API keys in README files, screenshots, or Git commits.
- Never expose the Gemini key through frontend environment variables.
- If a key is exposed, revoke it and create a replacement.

## 8. Configure and Start the Python FastAPI ML Service

The Python service receives model features and returns an outage prediction. It does not own application records or alert/incident workflows.

### Step 1: Open the ML Service

Open the ML service repository or folder supplied by your team.

### Step 2: Confirm the Configuration

Verify the following from the actual ML service source code:

- FastAPI module name
- Application variable
- Listening port
- Model-file path
- Feature names
- Feature order

These values are project-specific and should not be guessed.

### Step 3: Create a Virtual Environment

On Windows PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

On macOS/Linux:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

### Step 4: Install Dependencies

```bash
pip install -r requirements.txt
```

### Step 5: Verify the Model File

Ensure the trained Random Forest `.pkl` model exists at the path expected by the ML service.

Obtain the model from the team. Do not rename or relocate it unless the inference code is updated accordingly.

### Step 6: Start FastAPI

Substitute the confirmed module name and port:

```bash
uvicorn <MODULE_NAME>:app --host 127.0.0.1 --port <ML_SERVICE_PORT>
```

### Expected Prediction Response

The expected response contract includes:

- `outage_prediction`
- `outage_probability`
- `risk_level`
- `model_version`

Confirm the exact request schema and feature order against the ML service implementation.

**Important:** Training and inference must use the same feature order, units, preprocessing, and encoding.

If the backend's `MLServiceClient` has a configured base URL, ensure that it points to the actual local FastAPI host and port. The exact property name and value should be taken from the current backend source because they may vary by branch.

## 9. Configure and Start the Trend Analysis Service

The independent trend service receives ordered metric history from Spring Boot. It does not connect directly to PostgreSQL and does not replace the Random Forest service.

From the repository root, create a dedicated environment and install dependencies:

```powershell
cd .\trend-analysis-service
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8001
```

The backend defaults to `http://localhost:8001`; set `TREND_ANALYSIS_SERVICE_URL` to override it. The trend service provides `/health` and `/docs`.

## 10. Build and Run Spring Boot

From the backend project root:

### Build the Project

```bash
mvn clean install
```

### Start the Application

```bash
mvn spring-boot:run
```

If the repository includes Maven Wrapper, use the following commands on Windows:

```cmd
mvnw.cmd clean install
mvnw.cmd spring-boot:run
```

On macOS/Linux:

```bash
./mvnw clean install
./mvnw spring-boot:run
```

The backend is configured for **port 8080**.

Check the startup log for a successful application start and confirm that PostgreSQL is reachable.

Start the FastAPI service before exercising prediction-dependent monitoring flows.

## 11. Monitoring Workflow

The complete monitoring workflow operates as follows:

1. `MonitoringScheduler` triggers the monitoring cycle every 50 seconds.
2. `NetworkSimulator` creates synthetic telemetry for a tower.
3. `MetricService` persists the `NetworkMetric` record.
4. `PredictionService` sends the required feature values to `MLServiceClient`.
5. The FastAPI service runs the Random Forest model and returns the prediction, probability, risk level, and model version.
6. Spring Boot persists an `OutagePrediction`.
7. `RuleEngine` evaluates the metric and prediction values.
8. `AlertService` creates an alert when a configured rule is triggered, while checking for an existing active/acknowledged alert with the same tower and message.
9. `IncidentService` assigns alerts to an active incident for the tower or creates an incident when needed.
10. A user requests a report through the report API. `GeminiService` builds a prompt from incident and alert data, calls Gemini, and `ReportService` saves the generated report.
11. The React client polls REST endpoints to refresh its views.

The trend scheduler refreshes active towers every five minutes; the tower-details endpoint can also calculate a fresh result without causing persistence or alerts. The Python engine classifies 15-minute and 1-hour trends, estimates metric values 15 minutes ahead using linear regression, and checks recent readings with Isolation Forest. The scheduled refresh stores the latest per-tower result. A deduplicated alert is created only when at least two of the last three readings are anomalous; anomaly alerts do not automatically create incidents, avoiding treating them as outage-proxy labels. Neither anomaly nor historical similarity scores are probabilities; existing incident matching uses system-generated incidents and 1-hour/6-hour metric snapshots. Trend analysis does not alter the Random Forest result.

### Current Alert Thresholds

| Condition | Trigger Threshold |
|---|---:|
| Outage Probability | Greater than 80% |
| Packet Loss | Greater than 5% |
| Latency | Greater than 200 ms |
| CPU Usage | Greater than 90% |

These are the currently configured project rules, not universal network engineering limits.

Check `RuleEngine` before changing them.

## 12. Alert and Incident Lifecycle

### Alert Lifecycle

```text
ACTIVE
   |
   v
ACKNOWLEDGED
   |
   v
RESOLVED
```

- **ACTIVE:** Alert has been created and is awaiting acknowledgement.
- **ACKNOWLEDGED:** An operator has acknowledged the alert.
- **RESOLVED:** An operator has resolved the alert.

The current service prevents acknowledging an already resolved alert.

Resolving an alert updates its resolution timestamp and asks the incident service to check whether all alerts linked to that incident are resolved.

### Incident Lifecycle

The current incident statuses are:

```text
OPEN
  |
  v
INVESTIGATING
  |
  v
RESOLVED
```

An incident groups related alerts for a tower.

The incident model stores:

- Incident number
- Tower information
- Priority
- Status
- Opening time
- Optional resolution time

The incident is automatically marked resolved when all its linked alerts are resolved.

## 13. Gemini Incident Reports and Report History

Gemini report generation is user/API initiated.

The prompt uses incident, alert, metric, and prediction information available to the backend and requests the following sections:

1. Executive Summary
2. Root Cause Analysis
3. Business Impact
4. Recommended Actions

### Report Accuracy Guidelines

The prompt should not invent missing facts.

It should:

- Distinguish observed values from possible causes.
- Avoid combining measurements from different alerts as if they were one sample.
- Avoid unsupported claims about peaks, baselines, or throughput reduction.
- Avoid unsupported claims about customer impact.

### Report History

Reports are stored as history.

More than one report can belong to the same incident.

The report-history endpoint returns the newest report first. Selecting an older report should display the saved content rather than trigger a new Gemini request.

## 14. REST API Reference

Base URL for local development:

`http://localhost:8080`

### Towers

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/towers/{towerId}/trend-analysis` | Retrieve 15-minute/1-hour trends, metric estimates, anomaly status, and historical incident proxies |

### Alerts

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/alerts` | Retrieve alerts |
| GET | `/api/v1/alerts/tower/{towerId}` | Retrieve alerts for a tower |
| GET | `/api/v1/alerts/status/{status}` | Filter alerts by status |
| GET | `/api/v1/alerts/incident/{incidentId}` | Retrieve alerts for an incident |
| PATCH | `/api/v1/alerts/{id}/acknowledge` | Acknowledge an alert |
| PATCH | `/api/v1/alerts/{id}/resolve` | Resolve an alert |

### Incidents

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/incidents` | Retrieve incidents |
| GET | `/api/v1/incidents/tower/{towerId}` | Retrieve incidents for a tower |
| GET | `/api/v1/incidents/status/{status}` | Filter incidents by status |
| GET | `/api/v1/incidents/{incidentId}` | Retrieve one incident |

### Reports

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/v1/reports/generate/{incidentId}` | Generate and save a new Gemini report |
| GET | `/api/v1/reports` | Retrieve all generated reports |
| GET | `/api/v1/reports/incident/{incidentId}` | Retrieve saved report history for an incident, newest first |

The report generation endpoint may incur Gemini API usage.

Do not call it from the five-second telemetry polling loop.

Check the current controller and DTO source for exact response fields and any additional endpoints before integrating a new frontend feature.

## 15. Backend Package Structure

The current project is organized by feature/domain:

```text
com.networkmonitor
│
├── NetworkMonitoringBackendApplication.java
│
├── metrics
│   ├── entity/NetworkMetric.java
│   ├── repository/MetricRepository.java
│   ├── service/MetricService.java
│   ├── controller/MetricController.java
│   ├── dto/MetricDTO.java
│   └── mapper/MetricMapper.java
│
├── prediction
│   ├── entity/OutagePrediction.java
│   ├── repository/PredictionRepository.java
│   ├── service/PredictionService.java
│   ├── client/MLServiceClient.java
│   └── dto/
│       ├── PredictionRequestDTO.java
│       └── PredictionResponseDTO.java
│
├── alert
│   ├── entity/Alert.java
│   ├── repository/AlertRepository.java
│   ├── service/AlertService.java
│   ├── controller/AlertController.java
│   └── dto/ and mapper/ (where present)
│
├── incident
│   ├── entity/Incident.java
│   ├── repository/IncidentRepository.java
│   ├── service/IncidentService.java
│   └── controller/IncidentController.java
│
├── report
│   ├── entity/IncidentReport.java
│   ├── repository/ReportRepository.java
│   ├── service/ReportService.java
│   └── controller/ReportController.java
│
├── incidentaction
│   ├── entity/IncidentAction.java
│   ├── repository/IncidentActionRepository.java
│   └── service/IncidentActionService.java
│
├── ruleengine
│   ├── RuleEngine.java
│   └── RuleResult.java
│
├── simulator
│   └── NetworkSimulator.java
│
├── scheduler
│   └── MonitoringScheduler.java
│
├── monitoring
│   └── MonitoringOrchestrator.java
│
├── genai
│   ├── client/GeminiClient.java
│   ├── service/GeminiService.java
│   └── dto/
│       ├── GeminiRequestDTO.java
│       └── GeminiResponseDTO.java
│
├── tower
│   ├── entity/Tower.java
│   ├── repository/TowerRepository.java
│   └── service/TowerFleetInitializer.java
│
├── trend
│   ├── client/TrendAnalysisClient.java
│   ├── dto/
│   ├── entity/TrendAnalysisSnapshot.java
│   ├── repository/TrendAnalysisSnapshotRepository.java
│   └── service/TrendAnalysisService.java
│
└── common
    ├── config/
    └── exception/
        ├── GlobalExceptionHandler.java
        └── ResourceNotFoundException.java
```

The exact set of DTO, mapper, and configuration files can evolve as the team develops the project.

Use the checked-out source tree as the definitive structure.

## 16. Troubleshooting

| Symptom | Checks |
|---|---|
| Backend cannot connect to PostgreSQL | Confirm PostgreSQL is running, database name is correct, port is 5432, and username/password are valid. |
| Application fails during startup due to missing Gemini key | Set `GEMINI_API_KEY` in the process or IDE run configuration and restart the process. |
| Gemini authentication/model error | Verify the key is active, the configured model is available to the account, and the model property is correct. Never print the key in logs. |
| Prediction request fails | Start FastAPI, verify the configured base URL/port, inspect FastAPI logs, and compare request fields and feature order with the model's training pipeline. |
| Model file not found | Confirm the `.pkl` file exists at the path expected by the ML service and is the correct model artifact. |
| No alerts appear | Check that the scheduler is running, metrics and predictions are being saved, and values actually cross the configured rules. |
| Duplicate or unexpected incidents | Inspect active incident lookup and alert deduplication logic for the tower; verify alert-to-incident assignment. |
| Frontend cannot call backend | Confirm backend port 8080, endpoint paths, response DTOs, and the configured CORS origin. The current report controller allows `http://localhost:5173`; verify other controllers' CORS configuration as needed. |

## 17. Team Member Setup Checklist

- [ ] Obtain the backend repository URL and clone the project.
- [ ] Obtain the ML service repository/source and the correct `.pkl` model artifact.
- [ ] Install JDK 21, Maven, PostgreSQL 17, and the Python version required by the ML service.
- [ ] Create `network_monitoring_db` in PostgreSQL.
- [ ] Set `DB_PASSWORD` as an environment variable; keep credentials out of `application.properties`.
- [ ] Set `GEMINI_API_KEY` as an environment variable; do not commit it.
- [ ] Confirm the ML module name, FastAPI app variable, port, model path, request schema, and feature order with the ML owner.
- [ ] Start the ML service and verify its health/inference endpoint using the ML team's instructions.
- [ ] Build and start Spring Boot on port 8080.
- [ ] Verify that metrics and predictions are being persisted.
- [ ] Verify alert creation, acknowledgement, resolution, and incident auto-resolution.
- [ ] Generate a report through the report API and verify that report history is returned newest first.
- [ ] Configure the React frontend to use `http://localhost:8080` and verify REST polling.

## 18. Important Development Notes

- Use DTOs for API responses. Do not serialize JPA entities directly or expose lazy relationship graphs.
- Keep API keys and database passwords out of Git.
- Do not call Gemini on every scheduler tick. Generate reports only when requested or through an explicitly designed workflow.
- Keep ML training and inference preprocessing identical, including feature order and units.
- The current project uses REST polling. Do not add SSE/WebSockets unless the team explicitly changes the architecture.
- `spring.jpa.hibernate.ddl-auto=update` is convenient for local development but should not be treated as a production database migration plan.
- Confirm all placeholder values and endpoint contracts against the exact branch being used by the team before deployment.

---

## Conclusion

The AI-Powered Network Monitoring, Outage Prediction & Intelligent Incident Reporting System integrates Spring Boot, PostgreSQL, Python-based machine learning, and Google Gemini to provide an intelligent network monitoring and incident management solution.

The backend automates network metric collection, outage prediction, operational alert generation, incident management, and AI-assisted technical reporting through a centralized architecture.

It provides the foundation for a unified network monitoring platform that helps operators identify potential network issues, manage incidents, and make informed operational decisions.
