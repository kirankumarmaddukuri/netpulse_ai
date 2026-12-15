package com.networkmonitor.trend.service;

import com.networkmonitor.metrics.entity.NetworkMetric;
import com.networkmonitor.trend.dto.MetricTrendDTO;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class TrendFeatureCalculatorTest {

    private final TrendFeatureCalculator calculator =
            new TrendFeatureCalculator();

    @Test
    void identifiesWorseningTrendsAndDecliningThroughput() {
        LocalDateTime asOf = LocalDateTime.of(2026, 12, 15, 12, 0);
        List<NetworkMetric> history = List.of(
                metric(asOf.minusHours(6), 50, 5, 0.5, 100, 40, 50),
                metric(asOf.minusHours(5), 50, 5, 0.5, 100, 40, 50),
                metric(asOf.minusHours(1), 80, 8, 1.0, 70, 60, 65),
                metric(asOf.minusMinutes(45), 80, 8, 1.0, 70, 60, 65),
                metric(asOf.minusMinutes(30), 80, 8, 1.0, 70, 60, 65),
                metric(asOf.minusMinutes(15), 80, 8, 1.0, 70, 60, 65),
                metric(asOf, 80, 8, 1.0, 70, 60, 65)
        );

        TrendFeatureSnapshot snapshot = calculator.calculate(history, asOf);

        assertEquals("WORSENING", snapshot.trendStatus());
        assertTrue(snapshot.enoughHistoryForMatching());
        assertEquals(6, snapshot.metricTrends().size());

        MetricTrendDTO throughput = snapshot.metricTrends().stream()
                .filter(metric -> metric.metric().equals("Throughput"))
                .findFirst()
                .orElseThrow();
        assertEquals("DEGRADING", throughput.direction());
        assertTrue(throughput.sixHourChangePercent() < 0);
    }

    @Test
    void reportsInsufficientHistoryWhenWindowsAreNotCovered() {
        LocalDateTime asOf = LocalDateTime.of(2026, 12, 15, 12, 0);
        List<NetworkMetric> history = List.of(
                metric(asOf.minusMinutes(2), 50, 5, 0.5, 100, 40, 50),
                metric(asOf.minusMinutes(1), 55, 6, 0.6, 95, 42, 52),
                metric(asOf, 60, 7, 0.7, 90, 45, 54)
        );

        TrendFeatureSnapshot snapshot = calculator.calculate(history, asOf);

        assertEquals("INSUFFICIENT_HISTORY", snapshot.trendStatus());
        assertFalse(snapshot.enoughHistoryForMatching());
        assertTrue(snapshot.metricTrends().stream()
                .allMatch(metric -> metric.sixHourChangePercent() == null));
    }

    private NetworkMetric metric(
            LocalDateTime recordedAt,
            double latency,
            double jitter,
            double packetLoss,
            double throughput,
            double cpuUsage,
            double memoryUsage) {

        return NetworkMetric.builder()
                .recordedAt(recordedAt)
                .latency(latency)
                .jitter(jitter)
                .packetLoss(packetLoss)
                .throughput(throughput)
                .cpuUsage(cpuUsage)
                .memoryUsage(memoryUsage)
                .build();
    }
}
