from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, model_validator
from pydantic.alias_generators import to_camel


class MetricSample(BaseModel):
    model_config = ConfigDict(
        allow_inf_nan=False,
        alias_generator=to_camel,
        populate_by_name=True,
    )

    recorded_at: datetime
    latency: float = Field(ge=0)
    jitter: float = Field(ge=0)
    packet_loss: float = Field(ge=0)
    throughput: float = Field(ge=0)
    cpu_usage: float = Field(ge=0, le=100)
    memory_usage: float = Field(ge=0, le=100)
    temperature: float = Field(ge=-100, le=200)


class TrendAnalysisRequest(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
    )

    tower_id: str = Field(min_length=1, max_length=100)
    metrics: list[MetricSample] = Field(min_length=1, max_length=1000)

    @model_validator(mode="after")
    def metrics_are_time_ordered(self) -> "TrendAnalysisRequest":
        timestamps = [sample.recorded_at for sample in self.metrics]
        awareness = {timestamp.utcoffset() is not None for timestamp in timestamps}

        if len(awareness) != 1:
            raise ValueError("Metric timestamps must use a consistent timezone")
        if timestamps != sorted(timestamps):
            raise ValueError("Metric samples must be ordered by recorded_at")
        if len(set(timestamps)) != len(timestamps):
            raise ValueError("Metric sample timestamps must be unique")

        return self
