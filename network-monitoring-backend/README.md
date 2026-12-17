<div align="center">

# NetPulse AI · Backend

### The API and orchestration layer behind network monitoring

Spring Boot coordinates simulated telemetry, Python analysis services, PostgreSQL persistence, alert rules, incidents, and report generation.

</div>

---

## What this service does

The backend is the system of record and the central integration point for the NetPulse application. It:

- Runs a monitoring cycle every **50 seconds** and persists generated tower metrics.
- Requests an outage prediction from the Random Forest ML service.
- Evaluates telemetry and prediction results against operational alert rules.
- Groups qualifying operational alerts into tower incidents.
- Sends recent ordered metric history to the independent trend-analysis service.
- Persists the latest scheduled trend snapshots and creates deduplicated anomaly alerts.
- Exposes REST endpoints consumed by the React frontend.
- Generates and stores a Gemini incident report when requested.

## Architecture

```mermaid
flowchart LR
    SIM["Monitoring scheduler<br/>every 50 seconds"]
    API["Spring Boot services"]
    DB[("PostgreSQL")]
    ML["Random Forest<br/>FastAPI service"]
    TREND["Trend-analysis<br/>FastAPI service"]
    RULES["Rule engine"]
    ALERTS["Alerts and incidents"]
    UI["React frontend"]
    GEMINI["Google Gemini<br/>on report request"]

    SIM --> API
    API <-->|"metrics, predictions, snapshots"| DB
    API <-->|"current telemetry"| ML
    API -->|"ordered metric history"| TREND
    ML -->|"outage class, probability, risk"| API
    TREND -->|"trends, estimates, anomalies"| API
    API --> RULES --> ALERTS
    ALERTS --> DB
    UI <-->|"REST / JSON"| API
    API <-->|"report request / response"| GEMINI
```

The Random Forest output is the only outage probability. Trend directions and Isolation Forest anomaly scores are additional context; they do not adjust the model probability. The backend creates an anomaly alert when at least **two of the latest three readings** are flagged. Anomaly alerts are deduplicated and are not automatically attached to incidents.

## Technology

| Area | Stack |
|---|---|
| Runtime | Java 21, Spring Boot 4.2 |
| API | Spring Web MVC, REST/JSON |
| Persistence | Spring Data JPA, Hibernate, PostgreSQL |
| Build | Maven |
| Integrations | Python FastAPI services, Google Gemini API |

## Run locally

### Prerequisites

- JDK 21
- Maven 3.9+
- PostgreSQL
- The ML and trend-analysis services started separately
- `DB_PASSWORD` and `GEMINI_API_KEY` environment variables

See the [repository setup guide](../README.md#run-it-locally) for instructions to start the database and Python services.

### Create the database

Create a PostgreSQL database named `network_monitoring_db`:

```sql
CREATE DATABASE network_monitoring_db;
```

The local database URL and username are configured in `src/main/resources/application.properties`. Set the password and Gemini key in the PowerShell terminal that will start Spring Boot:

```powershell
$env:DB_PASSWORD = "YOUR_POSTGRES_PASSWORD"
$env:GEMINI_API_KEY = "YOUR_GEMINI_API_KEY"
```

### Start the backend

From the repository root:

```powershell
cd .\network-monitoring-backend
mvn spring-boot:run
```

The API listens on <http://localhost:8080>; API paths use the `/api/v1` prefix. Hibernate uses `ddl-auto=update` in the local configuration, so the application updates its schema at startup. This is a development convenience, not a production migration strategy.

### Service addresses

| Dependency | Default address | Configuration |
|---|---|---|
| PostgreSQL | `jdbc:postgresql://localhost:5432/network_monitoring_db` | `spring.datasource.*` properties |
| ML service | `http://127.0.0.1:8000` | Configured in `MLServiceClient` |
| Trend service | `http://localhost:8001` | `TREND_ANALYSIS_SERVICE_URL` / `trend-analysis.service.base-url` |
| Gemini API | Google Generative Language API | `GEMINI_API_KEY` and `gemini.api.*` |

The trend client has bounded request timeouts. Scheduled trend refreshes run every five minutes for active towers; the tower-details endpoint can also calculate a fresh result.

## API at a glance

Base URL: `http://localhost:8080/api/v1`

| Area | Method | Endpoint | Purpose |
|---|---|---|---|
| Towers | `GET` | `/towers` | List towers |
| Towers | `GET` | `/towers/{towerId}` | Get a tower |
| Towers | `GET` | `/towers/{towerId}/trend-analysis` | Analyze current tower history and return trend context |
| Metrics | `GET` | `/metrics` | List metrics |
| Metrics | `GET` | `/metrics/tower/{towerId}` | Get a tower's metric history |
| Metrics | `POST` | `/metrics` | Create a metric record |
| Predictions | `GET` | `/predictions` | List outage predictions |
| Predictions | `GET` | `/predictions/tower/{towerId}/history` | Get a tower's prediction history |
| Alerts | `GET` | `/alerts` | List alerts |
| Alerts | `PATCH` | `/alerts/{id}/acknowledge` | Acknowledge an alert |
| Alerts | `PATCH` | `/alerts/{id}/resolve` | Resolve an alert |
| Incidents | `GET` | `/incidents` | List incidents |
| Incidents | `GET` | `/incidents/{incidentId}` | Get incident details |
| Incidents | `PATCH` | `/incidents/{incidentId}/status?status=INVESTIGATING` | Change incident status |
| Reports | `GET` | `/reports` | List generated reports |
| Reports | `POST` | `/reports/generate/{incidentId}` | Generate and save a Gemini report |

The controllers also provide tower, alert, and incident lookup/filter routes. The Python service API contracts are described in the [ML guide](../ml-service/README.md) and [trend-analysis guide](../trend-analysis-service/README.md).

## Monitoring behavior

- Telemetry and prediction cycles run every **50 seconds**.
- Trend snapshots refresh every **5 minutes** for active towers.
- The trend engine uses **15-minute** and **1-hour** windows and can estimate metric values up to 15 minutes ahead when sufficient history exists.
- Trend analysis needs time-spaced readings. Expect early results to report insufficient data.
- The anomaly alert threshold is at least **2 flagged readings in the latest 3**.
- Operational alerts can be grouped into incidents; anomaly alerts do not automatically create incidents.
- Gemini report generation is user/API initiated, not part of each telemetry cycle.

## Development and troubleshooting

Run backend tests from this directory:

```powershell
mvn test
```

| Symptom | Check |
|---|---|
| Backend cannot connect to PostgreSQL | Confirm PostgreSQL is running, `network_monitoring_db` exists, and `DB_PASSWORD` is correct |
| Startup reports an unresolved configuration value | Set `DB_PASSWORD` and `GEMINI_API_KEY` in the backend process environment |
| Prediction requests fail | Start the ML service and check <http://127.0.0.1:8000/health> |
| Trend analysis fails | Start the trend service and check <http://127.0.0.1:8001/health>; confirm `TREND_ANALYSIS_SERVICE_URL` if customized |
| No trend alert appears | Confirm history is accumulating and that the detector confirms anomalies in at least two of the latest three readings |
| Frontend cannot reach the API | Check that Spring Boot is listening on port 8080 and inspect browser/network errors |

## Related guides

- [Project overview and complete local setup](../README.md)
- [Frontend](../network-monitoring-frontend/README.md)
- [Random Forest ML service](../ml-service/README.md)
- [Trend-analysis service](../trend-analysis-service/README.md)
