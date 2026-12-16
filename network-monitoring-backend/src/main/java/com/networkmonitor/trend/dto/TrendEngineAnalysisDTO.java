package com.networkmonitor.trend.dto;

import java.time.LocalDateTime;
import java.util.List;

public record TrendEngineAnalysisDTO(
        String towerId,
        LocalDateTime analyzedAt,
        int sampleCount,
        int shortWindowMinutes,
        int contextWindowMinutes,
        int forecastHorizonMinutes,
        String trendStatus,
        List<EngineMetricTrendDTO> metrics,
        TrendAnomalyDTO anomaly,
        String note
) {
}
