package com.networkmonitor.trend.dto;

import java.time.LocalDateTime;

public record EngineMetricTrendDTO(
        String metric,
        String unit,
        Double shortWindowChangePercent,
        Double contextWindowChangePercent,
        String shortWindowDirection,
        String contextWindowDirection,
        int forecastMinutes,
        Double forecastValue,
        LocalDateTime forecastAt
) {
}
