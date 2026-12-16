from datetime import timedelta

import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler

from app.schemas.trend_request import MetricSample, TrendAnalysisRequest
from app.schemas.trend_response import (
    AnomalyResult,
    MetricTrend,
    TrendAnalysisResponse,
)

SHORT_WINDOW_MINUTES = 15
CONTEXT_WINDOW_MINUTES = 60
FORECAST_HORIZON_MINUTES = 15
MIN_WINDOW_SAMPLES = 5
MIN_FORECAST_SAMPLES = 8
MIN_ANOMALY_BASELINE_SAMPLES = 15
ANOMALY_CONFIRMATION_WINDOW = 3
MIN_WINDOW_COVERAGE = 0.75
TREND_THRESHOLD_PERCENT = 10.0
MAX_CHANGE_PERCENT = 200.0

METRIC_DEFINITIONS = (
    ("latency", "Latency", "ms", True, 1.0),
    ("jitter", "Jitter", "ms", True, 1.0),
    ("packet_loss", "Packet loss", "%", True, 0.1),
    ("throughput", "Throughput", "", False, 1.0),
    ("cpu_usage", "CPU usage", "%", True, 1.0),
    ("memory_usage", "Memory usage", "%", True, 1.0),
    ("temperature", "Temperature", "°C", True, 1.0),
)

ANOMALY_FEATURES = (
    "latency",
    "jitter",
    "packet_loss",
    "throughput",
    "cpu_usage",
    "memory_usage",
    "temperature",
)


def analyze_trends(request: TrendAnalysisRequest) -> TrendAnalysisResponse:
    samples = request.metrics
    analyzed_at = samples[-1].recorded_at
    short_changes: list[float] = []
    context_changes: list[float] = []
    trends: list[MetricTrend] = []

    for key, label, unit, increases_are_adverse, baseline_floor in METRIC_DEFINITIONS:
        short_change = _window_change(
            samples,
            analyzed_at,
            SHORT_WINDOW_MINUTES,
            key,
            baseline_floor,
        )
        context_change = _window_change(
            samples,
            analyzed_at,
            CONTEXT_WINDOW_MINUTES,
            key,
            baseline_floor,
        )

        if short_change is not None:
            short_changes.append(_adverse_change(short_change, increases_are_adverse))
        if context_change is not None:
            context_changes.append(
                _adverse_change(context_change, increases_are_adverse)
            )

        forecast_value = _forecast_metric(samples, analyzed_at, key)
        trends.append(
            MetricTrend(
                metric=label,
                unit=unit,
                short_window_change_percent=short_change,
                context_window_change_percent=context_change,
                short_window_direction=_direction(
                    short_change, increases_are_adverse
                ),
                context_window_direction=_direction(
                    context_change, increases_are_adverse
                ),
                forecast_minutes=FORECAST_HORIZON_MINUTES,
                forecast_value=forecast_value,
                forecast_at=(
                    analyzed_at + timedelta(minutes=FORECAST_HORIZON_MINUTES)
                    if forecast_value is not None
                    else None
                ),
            )
        )

    trend_status = _overall_direction(short_changes, context_changes)
    anomaly = _detect_latest_anomaly(samples)

    return TrendAnalysisResponse(
        tower_id=request.tower_id,
        analyzed_at=analyzed_at,
        sample_count=len(samples),
        short_window_minutes=SHORT_WINDOW_MINUTES,
        context_window_minutes=CONTEXT_WINDOW_MINUTES,
        forecast_horizon_minutes=FORECAST_HORIZON_MINUTES,
        trend_status=trend_status,
        metrics=trends,
        anomaly=anomaly,
        note=(
            "Trend directions summarize recent telemetry. Forecast values are "
            "linear estimates, not outage probabilities. Isolation Forest "
            "scores indicate unusualness and are not probabilities."
        ),
    )


def _window_change(
    samples: list[MetricSample],
    analyzed_at,
    window_minutes: int,
    metric: str,
    baseline_floor: float,
) -> float | None:
    start = analyzed_at - timedelta(minutes=window_minutes)
    window = [sample for sample in samples if start <= sample.recorded_at <= analyzed_at]

    if len(window) < MIN_WINDOW_SAMPLES:
        return None

    observed_seconds = (window[-1].recorded_at - window[0].recorded_at).total_seconds()
    required_seconds = window_minutes * 60 * MIN_WINDOW_COVERAGE
    if observed_seconds < required_seconds:
        return None

    midpoint = start + timedelta(minutes=window_minutes / 2)
    earlier = [getattr(sample, metric) for sample in window if sample.recorded_at < midpoint]
    later = [getattr(sample, metric) for sample in window if sample.recorded_at >= midpoint]
    if len(earlier) < 2 or len(later) < 2:
        return None

    baseline = float(np.mean(earlier))
    recent = float(np.mean(later))
    denominator = max(abs(baseline), baseline_floor)
    change = ((recent - baseline) / denominator) * 100
    return round(float(np.clip(change, -MAX_CHANGE_PERCENT, MAX_CHANGE_PERCENT)), 1)


def _direction(change: float | None, increases_are_adverse: bool) -> str:
    if change is None:
        return "INSUFFICIENT_DATA"

    adverse_change = _adverse_change(change, increases_are_adverse)
    if adverse_change >= TREND_THRESHOLD_PERCENT:
        return "DEGRADING"
    if adverse_change <= -TREND_THRESHOLD_PERCENT:
        return "IMPROVING"
    return "STABLE"


def _adverse_change(change: float, increases_are_adverse: bool) -> float:
    return change if increases_are_adverse else -change


def _overall_direction(
    short_changes: list[float],
    context_changes: list[float],
) -> str:
    short_degrading = sum(change >= TREND_THRESHOLD_PERCENT for change in short_changes)
    short_improving = sum(change <= -TREND_THRESHOLD_PERCENT for change in short_changes)
    context_degrading = sum(
        change >= TREND_THRESHOLD_PERCENT for change in context_changes
    )
    context_improving = sum(
        change <= -TREND_THRESHOLD_PERCENT for change in context_changes
    )

    if short_degrading >= 2 or context_degrading >= 2:
        return "DEGRADING"
    if short_improving >= 2 and short_degrading == 0:
        return "IMPROVING"
    if context_improving >= 2 and context_degrading == 0:
        return "IMPROVING"
    if not short_changes and not context_changes:
        return "INSUFFICIENT_HISTORY"
    return "STABLE"


def _forecast_metric(
    samples: list[MetricSample],
    analyzed_at,
    metric: str,
) -> float | None:
    start = analyzed_at - timedelta(minutes=CONTEXT_WINDOW_MINUTES)
    window = [sample for sample in samples if start <= sample.recorded_at <= analyzed_at]

    if len(window) < MIN_FORECAST_SAMPLES:
        return None
    if (window[-1].recorded_at - window[0].recorded_at).total_seconds() < 30 * 60:
        return None

    x_values = np.array(
        [(sample.recorded_at - window[0].recorded_at).total_seconds() / 60 for sample in window],
        dtype=float,
    )
    y_values = np.array([getattr(sample, metric) for sample in window], dtype=float)
    slope, intercept = np.polyfit(x_values, y_values, 1)
    forecast_x = (analyzed_at - window[0].recorded_at).total_seconds() / 60
    forecast = float(intercept + slope * (forecast_x + FORECAST_HORIZON_MINUTES))

    if metric in {"cpu_usage", "memory_usage", "packet_loss"}:
        forecast = float(np.clip(forecast, 0, 100))
    elif metric != "temperature":
        forecast = max(0.0, forecast)
    return round(forecast, 2)


def _detect_latest_anomaly(samples: list[MetricSample]) -> AnomalyResult:
    if len(samples) < (
        MIN_ANOMALY_BASELINE_SAMPLES + ANOMALY_CONFIRMATION_WINDOW
    ):
        return AnomalyResult(
            detected=None,
            confirmed=None,
            anomalies_in_confirmation_window=0,
            score=None,
            method="IsolationForest",
            affected_metrics=[],
            explanation=(
                "At least 18 readings are required to compare recent samples "
                "with an anomaly baseline."
            ),
        )

    baseline = samples[:-ANOMALY_CONFIRMATION_WINDOW]
    recent_samples = samples[-ANOMALY_CONFIRMATION_WINDOW:]
    features = np.array(
        [[getattr(sample, metric) for metric in ANOMALY_FEATURES] for sample in baseline],
        dtype=float,
    )
    recent_features = np.array(
        [
            [getattr(sample, metric) for metric in ANOMALY_FEATURES]
            for sample in recent_samples
        ],
        dtype=float,
    )

    scaler = StandardScaler()
    baseline_scaled = scaler.fit_transform(features)
    recent_scaled = scaler.transform(recent_features)
    model = IsolationForest(
        contamination=0.05,
        random_state=42,
        n_estimators=100,
    )
    model.fit(baseline_scaled)

    predictions = model.predict(recent_scaled)
    latest_prediction = int(predictions[-1])
    anomalies_in_window = int(np.count_nonzero(predictions == -1))
    confirmed = anomalies_in_window >= 2
    latest_scaled = recent_scaled[-1:]
    score = float(model.decision_function(latest_scaled)[0])
    if latest_prediction != -1:
        return AnomalyResult(
            detected=False,
            confirmed=confirmed,
            anomalies_in_confirmation_window=anomalies_in_window,
            score=round(score, 4),
            method="IsolationForest",
            affected_metrics=[],
            explanation=(
                "The latest sample is within the learned recent baseline. "
                f"{anomalies_in_window} of the last "
                f"{ANOMALY_CONFIRMATION_WINDOW} readings were flagged."
            ),
        )

    affected_metrics = _largest_metric_deviations(features, recent_features[-1])
    return AnomalyResult(
        detected=True,
        confirmed=confirmed,
        anomalies_in_confirmation_window=anomalies_in_window,
        score=round(score, 4),
        method="IsolationForest",
        affected_metrics=affected_metrics,
        explanation=(
            "The latest sample differs from the preceding readings. "
            f"{anomalies_in_window} of the last "
            f"{ANOMALY_CONFIRMATION_WINDOW} readings were flagged. The score "
            "is an anomaly indicator, not an outage probability."
        ),
    )


def _largest_metric_deviations(
    baseline: np.ndarray,
    latest: np.ndarray,
) -> list[str]:
    mean = np.mean(baseline, axis=0)
    standard_deviation = np.std(baseline, axis=0)
    deviations = np.divide(
        np.abs(latest - mean),
        standard_deviation,
        out=np.zeros_like(mean),
        where=standard_deviation > 1e-9,
    )
    indices = np.argsort(deviations)[::-1][:3]
    return [
        METRIC_DEFINITIONS[index][1]
        for index in indices
        if deviations[index] > 1.0
    ]
