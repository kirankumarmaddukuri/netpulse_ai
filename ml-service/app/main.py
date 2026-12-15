
from fastapi import FastAPI

from app.api.prediction_routes import router as prediction_router

app = FastAPI(
    title="Network Monitoring ML Service",
    description="AI-powered network outage prediction service",
    version="1.0.0"
)


@app.get("/")
def root():
    return {
        "message": "Network Monitoring ML Service is running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "ML Service"
    }


app.include_router(prediction_router)
