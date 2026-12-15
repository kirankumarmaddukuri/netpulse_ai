package com.networkmonitor.ruleengine;

import com.networkmonitor.metrics.entity.NetworkMetric;
import com.networkmonitor.prediction.entity.OutagePrediction;

import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
public class RuleEngine {

    private static final double OUTAGE_PROBABILITY_THRESHOLD = 80.0;
    private static final double PACKET_LOSS_THRESHOLD = 5.0;
    private static final double LATENCY_THRESHOLD = 200.0;
    private static final double CPU_USAGE_THRESHOLD = 90.0;

    public RuleResult evaluateRules(
            NetworkMetric metric,
            OutagePrediction prediction) {

        List<String> triggeredRules = new ArrayList<>();

        // Rule 1: High outage probability
        if (prediction != null &&
                prediction.getOutageProbability() > OUTAGE_PROBABILITY_THRESHOLD) {

            triggeredRules.add("HIGH_OUTAGE_PROBABILITY");
        }

        // Rule 2: High packet loss
        if (metric.getPacketLoss() > PACKET_LOSS_THRESHOLD) {
            triggeredRules.add("HIGH_PACKET_LOSS");
        }

        // Rule 3: High latency
        if (metric.getLatency() > LATENCY_THRESHOLD) {
            triggeredRules.add("HIGH_LATENCY");
        }

        // Rule 4: High CPU usage
        if (metric.getCpuUsage() > CPU_USAGE_THRESHOLD) {
            triggeredRules.add("HIGH_CPU_USAGE");
        }

        return new RuleResult(
                !triggeredRules.isEmpty(),
                triggeredRules
        );
    }
}