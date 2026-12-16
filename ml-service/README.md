# NetPulse AI ML Service

The ML service is a standalone FastAPI application that loads the trained Random Forest model and returns an outage class, outage probability, risk level, and model version. It does not access PostgreSQL or manage alerts and incidents; those responsibilities belong to Spring Boot.

## Requirements

- Python 3.11 or later; Python 3.12 is recommended.
- The model artifact at `app/models/outage_model.pkl`.
- Dependencies listed in `requirements.txt`.

The saved model uses scikit-learn 1.9.1. Install that exact version for compatibility.

## Run on Windows

From the repository root, create a virtual environment and install dependencies:

```powershell
cd .\ml-service
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -r requirements.txt scikit-learn==1.9.1
```

Start the service:

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

The commands invoke the environment's Python directly, so shell activation is not required.

- Health check: <http://127.0.0.1:8000/health>
- Interactive API documentation: <http://127.0.0.1:8000/docs>

## API

`POST /api/v1/predictions/`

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

`cpu_usage` and `memory_usage` must be between 0 and 100. Other non-negative measurements and `alarm_count` are validated as non-negative; temperature may be negative.

The response contains `tower_id`, `outage_prediction`, `outage_probability`, `risk_level`, and `model_version`. The probability is a fraction between 0 and 1. Risk is `CRITICAL` at 0.80+, `HIGH` at 0.60+, `MEDIUM` at 0.30+, and otherwise `LOW`.

## Integration and limitations

Spring Boot calls this service at `http://127.0.0.1:8000` by default. Keep the service reachable while the backend is running. The trend-analysis service is a separate process and does not change the Random Forest prediction or probability.

The probability is the model's estimate based on its training data; it should not be treated as a guarantee of an outage. Prediction quality depends on the quality and representativeness of training data and matching feature definitions.
