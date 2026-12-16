from fastapi import FastAPI

from app.api.trend_routes import router as trend_router

app = FastAPI(
    title="NetPulse AI Trend Analysis Service",
    description=(
        "Analyzes tower telemetry trends, detects anomalous readings, "
        "and estimates short-term metric values."
    ),
    version="1.0.0",
)


@app.get("/")
def root() -> dict[str, str]:
    return {"message": "NetPulse AI Trend Analysis Service is running"}


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "healthy", "service": "Trend Analysis Service"}


app.include_router(trend_router, prefix="/api/v1")
