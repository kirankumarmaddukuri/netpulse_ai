
from pydantic import BaseModel, Field


class PredictionRequest(BaseModel):

    tower_id: str

    latency: float = Field(ge=0)
    jitter: float = Field(ge=0)
    packet_loss: float = Field(ge=0)
    throughput: float = Field(ge=0)
    cpu_usage: float = Field(ge=0, le=100)
    memory_usage: float = Field(ge=0, le=100)
    temperature: float
    alarm_count: int = Field(ge=0)
