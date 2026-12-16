package com.networkmonitor.trend.dto;

import java.time.LocalDateTime;
import java.util.List;

public record TrendAnalysisDTO(
        String towerId,
        LocalDateTime asOf,
        String trendStatus,
        int sampleCount,
        int historyWindowHours,
        int predictionHorizonMinutes,
        boolean enoughHistoryForMatching,
        List<MetricTrendDTO> metricTrends,
        List<SimilarIncidentDTO> similarIncidents,
        String note,
        TrendEngineAnalysisDTO engineAnalysis
) {
}
