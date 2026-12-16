from datetime import datetime

from pydantic import BaseModel
from pydantic.alias_generators import to_camel


class TrendResponseModel(BaseModel):
    model_config = {"alias_generator": to_camel, "populate_by_name": True}


class MetricTrend(TrendResponseModel):
    metric: str
    unit: str
    short_window_change_percent: float | None
    context_window_change_percent: float | None
    short_window_direction: str
    context_window_direction: str
    forecast_minutes: int
    forecast_value: float | None
    forecast_at: datetime | None


class AnomalyResult(TrendResponseModel):
    detected: bool | None
    confirmed: bool | None
    anomalies_in_confirmation_window: int
    score: float | None
    method: str
    affected_metrics: list[str]
    explanation: str


class TrendAnalysisResponse(TrendResponseModel):
    tower_id: str
    analyzed_at: datetime
    sample_count: int
    short_window_minutes: int
    context_window_minutes: int
    forecast_horizon_minutes: int
    trend_status: str
    metrics: list[MetricTrend]
    anomaly: AnomalyResult
    note: str
