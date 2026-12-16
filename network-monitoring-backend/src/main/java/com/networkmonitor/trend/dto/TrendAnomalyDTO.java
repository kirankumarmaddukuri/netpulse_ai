package com.networkmonitor.trend.dto;

import java.util.List;

public record TrendAnomalyDTO(
        Boolean detected,
        Boolean confirmed,
        int anomaliesInConfirmationWindow,
        Double score,
        String method,
        List<String> affectedMetrics,
        String explanation
) {
}
