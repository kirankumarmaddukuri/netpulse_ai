<div align="center">

# NetPulse AI · Trend Analysis

### Put recent readings in context

An independent FastAPI service for metric trends, short-horizon estimates, and unusual-reading detection.

</div>

---

## Responsibility

Spring Boot retrieves ordered telemetry history from PostgreSQL and sends bounded samples to this service. The trend service analyzes the input and returns a result; it does **not** connect to PostgreSQL or alter the Random Forest prediction.

| Analysis | Current behavior |
|---|---|
| Short-term window | 15 minutes |
| Context window | 1 hour |
| Metrics | Latency, jitter, packet loss, throughput, CPU, memory, temperature |
| Metric direction | Improving, degrading, stable, or insufficient data |
| Estimate | Linear-regression estimate up to 15 minutes ahead when enough samples and coverage exist |
| Anomaly method | scikit-learn Isolation Forest over recent readings |

The simulator records metrics every **50 seconds**. Spring Boot runs a scheduled trend refresh every **5 minutes** and can also request a fresh result for Tower Details. Allow around 15 minutes for a short window and an hour for full context. Early results may be marked insufficient until history is available.

### Anomaly is not outage probability

Isolation Forest scores identify unusualness; they do not estimate the chance of an outage. Spring Boot creates a deduplicated anomaly alert only when at least **two of the latest three readings** are flagged. Anomaly alerts do not automatically create incidents, and anomaly/trend results do not combine with the Random Forest probability.

## Run locally on Windows

From the repository root:

```powershell
cd .\trend-analysis-service
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8001
```

The Python environment is invoked directly, so activation is not required.

- Health: <http://127.0.0.1:8001/health>
- Interactive API docs: <http://127.0.0.1:8001/docs>

Spring Boot uses `http://localhost:8001` by default. To change it, set `TREND_ANALYSIS_SERVICE_URL` in the backend process.

## API

### `POST /api/v1/trend-analysis/analyze`

The service accepts one tower ID and between 1 and 1,000 metric samples. Samples must have unique, consistently timezone-aware (or consistently timezone-naive) ISO-8601 timestamps in ascending order.

Example request:

```json
{
  "towerId": "TWR-001",
  "metrics": [
    {
      "recordedAt": "2026-12-17T10:00:00Z",
      "latency": 42.5,
      "jitter": 3.2,
      "packetLoss": 0.4,
      "throughput": 85.0,
      "cpuUsage": 52.0,
      "memoryUsage": 61.0,
      "temperature": 44.0
    }
  ]
}
```

The service responds with the analysis timestamp, sample count, overall trend status, per-metric changes and directions, optional estimates, and an anomaly result. Open `/docs` for the complete live request and response schemas.

## Tests

Install the test runner in the service environment and run the focused suite:

```powershell
.\.venv\Scripts\python.exe -m pip install pytest
.\.venv\Scripts\python.exe -m pytest -q
```

## Related guides

- [Project overview and local setup](../README.md)
- [Spring Boot integration](../network-monitoring-backend/README.md)
- [Frontend presentation](../network-monitoring-frontend/README.md)
- [Random Forest ML service](../ml-service/README.md)
