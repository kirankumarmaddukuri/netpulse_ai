from fastapi import APIRouter

from app.schemas.trend_request import TrendAnalysisRequest
from app.schemas.trend_response import TrendAnalysisResponse
from app.services.trend_analyzer import analyze_trends

router = APIRouter(tags=["trend-analysis"])


@router.post(
    "/trend-analysis/analyze",
    response_model=TrendAnalysisResponse,
)
def analyze(request: TrendAnalysisRequest) -> TrendAnalysisResponse:
    return analyze_trends(request)
