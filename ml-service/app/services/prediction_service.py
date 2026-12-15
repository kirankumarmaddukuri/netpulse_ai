
import pandas as pd

from app.utils.model_loader import (
    model,
    FEATURES,
    MODEL_VERSION
)

from app.schemas.prediction_request import PredictionRequest
from app.schemas.prediction_response import PredictionResponse


def predict_outage(request: PredictionRequest) -> PredictionResponse:

    # 1. Prepare input features in training order
    input_data = pd.DataFrame(
        [[
            request.latency,
            request.jitter,
            request.packet_loss,
            request.throughput,
            request.cpu_usage,
            request.memory_usage,
            request.temperature,
            request.alarm_count
        ]],
        columns=FEATURES
    )

    # 2. Predict outage class
    prediction = int(model.predict(input_data)[0])

    # 3. Calculate outage probability
    probabilities = model.predict_proba(input_data)[0]
    outage_probability = float(probabilities[list(model.classes_).index(1)])

    # 4. Determine risk level
    if outage_probability >= 0.80:
        risk_level = "CRITICAL"
    elif outage_probability >= 0.60:
        risk_level = "HIGH"
    elif outage_probability >= 0.30:
        risk_level = "MEDIUM"
    else:
        risk_level = "LOW"

    # 5. Return response
    return PredictionResponse(
        tower_id=request.tower_id,
        outage_prediction=prediction,
        outage_probability=round(outage_probability, 4),
        risk_level=risk_level,
        model_version=MODEL_VERSION
    )
