package com.networkmonitor.trend.service;

import com.networkmonitor.metrics.entity.NetworkMetric;
import com.networkmonitor.trend.dto.MetricTrendDTO;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.ToDoubleFunction;

final class TrendFeatureCalculator {

    private static final List<MetricDefinition> METRICS = List.of(
            new MetricDefinition("latency", "Latency", NetworkMetric::getLatency, 1.0, true),
            new MetricDefinition("jitter", "Jitter", NetworkMetric::getJitter, 1.0, true),
            new MetricDefinition("packetLoss", "Packet loss", NetworkMetric::getPacketLoss, 0.1, true),
            new MetricDefinition("throughput", "Throughput", NetworkMetric::getThroughput, 1.0, false),
            new MetricDefinition("cpuUsage", "CPU usage", NetworkMetric::getCpuUsage, 1.0, true),
            new MetricDefinition("memoryUsage", "Memory usage", NetworkMetric::getMemoryUsage, 1.0, true)
    );

    private static final double CHANGE_THRESHOLD_PERCENT = 10.0;
    private static final double MAX_CHANGE_PERCENT = 200.0;

    TrendFeatureSnapshot calculate(
            List<NetworkMetric> metrics,
            LocalDateTime asOf) {

        Map<String, Double> features = new LinkedHashMap<>();
        List<MetricTrendDTO> metricTrends = new ArrayList<>();
        int worseningSignals = 0;
        int improvingSignals = 0;
        int availableSixHourTrends = 0;

        for (MetricDefinition metric : METRICS) {
            Double oneHourChange = calculateChange(
                    metrics,
                    asOf,
                    Duration.ofHours(1),
                    metric);
            Double sixHourChange = calculateChange(
                    metrics,
                    asOf,
                    Duration.ofHours(6),
                    metric);

            if (oneHourChange != null) {
                features.put(metric.key() + "_1h", oneHourChange);
            }
            if (sixHourChange != null) {
                features.put(metric.key() + "_6h", sixHourChange);
                availableSixHourTrends++;

                double adverseChange = metric.increasesAreAdverse()
                        ? sixHourChange
                        : -sixHourChange;

                if (adverseChange >= CHANGE_THRESHOLD_PERCENT) {
                    worseningSignals++;
                } else if (adverseChange <= -CHANGE_THRESHOLD_PERCENT) {
                    improvingSignals++;
                }
            }

            metricTrends.add(new MetricTrendDTO(
                    metric.label(),
                    oneHourChange,
                    sixHourChange,
                    direction(metric, sixHourChange)
            ));
        }

        boolean enoughHistoryForMatching =
                features.size() == METRICS.size() * 2;
        String trendStatus;

        if (availableSixHourTrends != METRICS.size()) {
            trendStatus = "INSUFFICIENT_HISTORY";
        } else if (worseningSignals >= 2) {
            trendStatus = "WORSENING";
        } else if (improvingSignals >= 2 && worseningSignals == 0) {
            trendStatus = "RECOVERING";
        } else {
            trendStatus = "STABLE";
        }

        return new TrendFeatureSnapshot(
                trendStatus,
                features,
                List.copyOf(metricTrends),
                enoughHistoryForMatching
        );
    }

    private Double calculateChange(
            List<NetworkMetric> metrics,
            LocalDateTime asOf,
            Duration window,
            MetricDefinition metric) {

        LocalDateTime start = asOf.minus(window);
        LocalDateTime midpoint = start.plusNanos(window.toNanos() / 2);

        List<NetworkMetric> inWindow = metrics.stream()
                .filter(sample -> sample.getRecordedAt() != null)
                .filter(sample -> !sample.getRecordedAt().isBefore(start))
                .filter(sample -> !sample.getRecordedAt().isAfter(asOf))
                .toList();

        if (inWindow.size() < 4) {
            return null;
        }

        NetworkMetric first = inWindow.get(0);
        NetworkMetric last = inWindow.get(inWindow.size() - 1);
        long observedSeconds = Duration.between(
                first.getRecordedAt(),
                last.getRecordedAt()).getSeconds();

        if (observedSeconds < window.getSeconds() / 2) {
            return null;
        }

        List<Double> earlierValues = new ArrayList<>();
        List<Double> laterValues = new ArrayList<>();

        for (NetworkMetric sample : inWindow) {
            if (sample.getRecordedAt().isBefore(midpoint)) {
                earlierValues.add(metric.value().applyAsDouble(sample));
            } else {
                laterValues.add(metric.value().applyAsDouble(sample));
            }
        }

        if (earlierValues.isEmpty() || laterValues.isEmpty()) {
            return null;
        }

        double earlierAverage = average(earlierValues);
        double laterAverage = average(laterValues);
        double denominator = Math.max(
                Math.abs(earlierAverage),
                metric.minimumBaseline());

        double changePercent =
                ((laterAverage - earlierAverage) / denominator) * 100.0;

        return Math.max(
                -MAX_CHANGE_PERCENT,
                Math.min(MAX_CHANGE_PERCENT, changePercent));
    }

    private String direction(
            MetricDefinition metric,
            Double sixHourChange) {

        if (sixHourChange == null) {
            return "INSUFFICIENT_DATA";
        }

        double adverseChange = metric.increasesAreAdverse()
                ? sixHourChange
                : -sixHourChange;

        if (adverseChange >= CHANGE_THRESHOLD_PERCENT) {
            return "DEGRADING";
        }
        if (adverseChange <= -CHANGE_THRESHOLD_PERCENT) {
            return "IMPROVING";
        }
        return "STABLE";
    }

    private double average(List<Double> values) {
        return values.stream()
                .mapToDouble(Double::doubleValue)
                .average()
                .orElseThrow();
    }

    private record MetricDefinition(
            String key,
            String label,
            ToDoubleFunction<NetworkMetric> value,
            double minimumBaseline,
            boolean increasesAreAdverse) {
    }
}

record TrendFeatureSnapshot(
        String trendStatus,
        Map<String, Double> features,
        List<MetricTrendDTO> metricTrends,
        boolean enoughHistoryForMatching) {
}
