<div align="center">

# NetPulse AI · Random Forest Service

### Outage-risk inference from current tower metrics

Standalone FastAPI service that loads the project's trained Random Forest model and returns an outage class, probability, and risk level.

</div>

---

## Responsibility

The ML service handles **inference only**. Spring Boot sends it the current tower features, stores the returned prediction, and applies the application's alert and incident workflows.

This service does not connect to PostgreSQL, analyze historical trend windows, create alerts, or manage incidents. Trend analysis is handled by the separate [trend-analysis service](../trend-analysis-service/README.md).

## Model inputs

The request contains eight model features:

| Field | Meaning | Validation |
|---|---|---|
| `tower_id` | Tower identifier | Required |
| `latency` | Network latency | Non-negative |
| `jitter` | Latency variation | Non-negative |
| `packet_loss` | Packet loss measurement | Non-negative |
| `throughput` | Network throughput | Non-negative |
| `cpu_usage` | CPU utilization | 0–100 |
| `memory_usage` | Memory utilization | 0–100 |
| `temperature` | Equipment temperature | Numeric |
| `alarm_count` | Current alarm count | Non-negative integer |

The implementation maps these inputs into the feature order stored with the model artifact. The model file is `app/models/outage_model.pkl`.

## Run locally on Windows

### Prerequisites

- Python 3.11+; Python 3.12 is recommended
- The checked-in model file at `app/models/outage_model.pkl`

From the repository root:

```powershell
cd .\ml-service
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -r requirements.txt scikit-learn==1.9.1
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

The serialized model uses scikit-learn **1.9.1**. The commands invoke the virtual environment directly; PowerShell activation is not required.

- Health: <http://127.0.0.1:8000/health>
- Interactive API docs: <http://127.0.0.1:8000/docs>

Keep the service running while Spring Boot is making predictions. The backend's current `MLServiceClient` targets `http://127.0.0.1:8000`.

## API

### `POST /api/v1/predictions/`

Example request:

```json
{
  "tower_id": "TWR-001",
  "latency": 42.5,
  "jitter": 3.2,
  "packet_loss": 0.4,
  "throughput": 85.0,
  "cpu_usage": 52.0,
  "memory_usage": 61.0,
  "temperature": 44.0,
  "alarm_count": 1
}
```

The response contains:

| Field | Meaning |
|---|---|
| `tower_id` | Identifier from the request |
| `outage_prediction` | Predicted class |
| `outage_probability` | Model probability as a fraction from 0 to 1 |
| `risk_level` | `LOW`, `MEDIUM`, `HIGH`, or `CRITICAL` |
| `model_version` | Version recorded with the model artifact |

Risk bands in the inference code are `CRITICAL` at 0.80+, `HIGH` at 0.60+, `MEDIUM` at 0.30+, and otherwise `LOW`.

## Limitations

The probability is an estimate produced by the trained model; it is not a guarantee of an outage. Its usefulness depends on representative training data and consistent feature meanings, units, and preprocessing. The model output is separate from the trend and anomaly results.

## Related guides

- [Project overview and local setup](../README.md)
- [Spring Boot integration](../network-monitoring-backend/README.md)
- [Trend-analysis service](../trend-analysis-service/README.md)
