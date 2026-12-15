
from fastapi import APIRouter, HTTPException

from app.schemas.prediction_request import PredictionRequest
from app.schemas.prediction_response import PredictionResponse
from app.services.prediction_service import predict_outage

router = APIRouter(
    prefix="/api/v1/predictions",
    tags=["Outage Predictions"]
)


@router.post("/", response_model=PredictionResponse)
def predict(request: PredictionRequest):

    try:
        return predict_outage(request)

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {str(e)}"
        )
