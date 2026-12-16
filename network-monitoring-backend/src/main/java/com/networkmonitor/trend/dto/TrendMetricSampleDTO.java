package com.networkmonitor.trend.dto;

import java.time.LocalDateTime;

public record TrendMetricSampleDTO(
        LocalDateTime recordedAt,
        double latency,
        double jitter,
        double packetLoss,
        double throughput,
        double cpuUsage,
        double memoryUsage,
        double temperature
) {
}
