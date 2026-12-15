package com.networkmonitor.trend.dto;

public record MetricTrendDTO(
        String metric,
        Double oneHourChangePercent,
        Double sixHourChangePercent,
        String direction
) {
}
