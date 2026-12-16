package com.networkmonitor.trend.dto;

import java.util.List;

public record TrendEngineRequestDTO(
        String towerId,
        List<TrendMetricSampleDTO> metrics
) {
}
