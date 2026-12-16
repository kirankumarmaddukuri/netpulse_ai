# NetPulse AI Trend Analysis Service

Standalone FastAPI service for trend classification, unusual-reading detection, and short-horizon metric estimates. It runs separately from `ml-service`; the existing Random Forest model and API are unchanged.

## What it analyzes

- 15-minute short-term change and 1-hour context for latency, jitter, packet loss, throughput, CPU, memory, and temperature.
- Per-metric `DEGRADING`, `IMPROVING`, `STABLE`, or `INSUFFICIENT_DATA` direction.
- A 15-minute linear-regression estimate when at least eight readings span 30 minutes.
- The latest readings against the preceding baseline using scikit-learn Isolation Forest.

The backend sends ordered history to this service. The service does not connect to PostgreSQL. Isolation Forest scores and metric estimates are not outage probabilities.

The backend scheduler runs every 50 seconds; this service is scheduled by the backend every five minutes. A 15-minute window therefore usually has about 18 readings, while a one-hour window usually has about 72. The engine requires enough readings and time coverage before returning changes or estimates.

## Run on Windows

From the repository root:

```powershell
cd .\trend-analysis-service
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8001
```

- Health check: <http://127.0.0.1:8001/health>
- Interactive API: <http://127.0.0.1:8001/docs>

Set `TREND_ANALYSIS_SERVICE_URL` in the Spring Boot process if the service uses a different base URL. The default is `http://localhost:8001`.

## API

`POST /api/v1/trend-analysis/analyze`

The request contains `towerId` and a time-ordered `metrics` array. Each sample has an ISO-8601 `recordedAt` plus `latency`, `jitter`, `packetLoss`, `throughput`, `cpuUsage`, `memoryUsage`, and `temperature`. The API rejects unordered or duplicate timestamps and caps the request at 1,000 samples.

The response contains the analysis timestamp, sample count, trend status, per-metric window changes and direction, optional forecast values, and an anomaly result. At least two of the last three readings must be flagged before Spring Boot creates an anomaly alert. Anomaly scores indicate unusualness only and must not be interpreted as a probability.

## Tests

```powershell
.\.venv\Scripts\python.exe -m pip install pytest
.\.venv\Scripts\python.exe -m pytest -q
```
