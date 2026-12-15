 
from pydantic import BaseModel


class PredictionResponse(BaseModel):
    tower_id: str
    outage_prediction: int
    outage_probability: float
    risk_level: str
    model_version: str
