from datetime import datetime, timedelta

from app.schemas.trend_request import MetricSample, TrendAnalysisRequest
from app.services.trend_analyzer import analyze_trends


def build_request(latency_step: float = 0.0) -> TrendAnalysisRequest:
    start = datetime(2026, 12, 16, 10, 0)
    samples = []
    for index in range(73):
        samples.append(
            MetricSample(
                recorded_at=start + timedelta(seconds=index * 50),
                latency=40 + index * latency_step,
                jitter=5 + index * latency_step / 10,
                packet_loss=0.5 + index * latency_step / 100,
                throughput=max(1, 100 - index * latency_step),
                cpu_usage=40 + index * latency_step / 5,
                memory_usage=50 + index * latency_step / 10,
                temperature=35 + index * latency_step / 20,
            )
        )
    return TrendAnalysisRequest(tower_id="TWR-001", metrics=samples)


def test_classifies_increasing_latency_and_returns_forecast() -> None:
    response = analyze_trends(build_request(latency_step=1.2))
    latency = next(metric for metric in response.metrics if metric.metric == "Latency")

    assert response.short_window_minutes == 15
    assert response.context_window_minutes == 60
    assert response.trend_status == "DEGRADING"
    assert latency.short_window_direction == "DEGRADING"
    assert latency.context_window_direction == "DEGRADING"
    assert latency.forecast_value is not None
    assert response.anomaly.detected is True
    assert response.anomaly.confirmed is True
    assert response.anomaly.anomalies_in_confirmation_window >= 2


def test_stable_samples_do_not_confirm_an_anomaly() -> None:
    response = analyze_trends(build_request())

    assert response.anomaly.detected is False
    assert response.anomaly.confirmed is False


def test_reports_insufficient_history_without_fabricating_forecasts() -> None:
    request = build_request()
    request.metrics = request.metrics[-4:]

    response = analyze_trends(request)

    assert response.trend_status == "INSUFFICIENT_HISTORY"
    assert all(metric.forecast_value is None for metric in response.metrics)
    assert response.anomaly.detected is None


def test_rejects_unsorted_or_duplicate_timestamps() -> None:
    samples = build_request().metrics
    samples[1], samples[2] = samples[2], samples[1]

    try:
        TrendAnalysisRequest(tower_id="TWR-001", metrics=samples)
    except ValueError as error:
        assert "ordered" in str(error)
    else:
        raise AssertionError("Expected unsorted samples to be rejected")


def test_java_camel_case_payload_and_response_contract() -> None:
    request = build_request()
    camel_case_request = request.model_dump(by_alias=True)
    parsed_request = TrendAnalysisRequest.model_validate(camel_case_request)

    response = analyze_trends(parsed_request)
    camel_case_response = response.model_dump(by_alias=True)

    assert "towerId" in camel_case_request
    assert "recordedAt" in camel_case_request["metrics"][0]
    assert "trendStatus" in camel_case_response
    assert "shortWindowChangePercent" in camel_case_response["metrics"][0]
