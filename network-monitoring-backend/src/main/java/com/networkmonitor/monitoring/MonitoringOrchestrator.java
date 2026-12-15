package com.networkmonitor.monitoring;

import com.networkmonitor.alert.service.AlertService;
import com.networkmonitor.metrics.entity.NetworkMetric;
import com.networkmonitor.metrics.repository.MetricRepository;
import com.networkmonitor.prediction.entity.OutagePrediction;
import com.networkmonitor.prediction.repository.PredictionRepository;
import com.networkmonitor.prediction.service.PredictionService;
import com.networkmonitor.ruleengine.RuleEngine;
import com.networkmonitor.ruleengine.RuleResult;
import com.networkmonitor.simulator.NetworkSimulator;
import com.networkmonitor.incident.service.IncidentService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MonitoringOrchestrator {

    private final NetworkSimulator networkSimulator;
    private final MetricRepository metricRepository;
    private final PredictionService predictionService;
    private final PredictionRepository predictionRepository;
    private final RuleEngine ruleEngine;
    private final AlertService alertService;
    private final IncidentService incidentService;

    public MonitoringOrchestrator(
            NetworkSimulator networkSimulator,
            MetricRepository metricRepository,
            PredictionService predictionService,
            PredictionRepository predictionRepository,
            RuleEngine ruleEngine,
            AlertService alertService,
            IncidentService incidentService) {

        this.networkSimulator = networkSimulator;
        this.metricRepository = metricRepository;
        this.predictionService = predictionService;
        this.predictionRepository = predictionRepository;
        this.ruleEngine = ruleEngine;
        this.alertService = alertService;
        this.incidentService = incidentService;
    }

    public void runMonitoringCycle() {

        // Step 1: Generate metrics for all towers
        List<NetworkMetric> metrics =
                networkSimulator.generateMetrics();

        // Step 2: Process each tower's metrics
        for (NetworkMetric metric : metrics) {

            // Step 3: Save network metric
            NetworkMetric savedMetric =
                    metricRepository.save(metric);

            // Step 4: Generate ML prediction
            predictionService.predictOutage(savedMetric);

            // Step 5: Retrieve the saved prediction
            OutagePrediction prediction =
                    predictionRepository
                            .findByNetworkMetricId(savedMetric.getId())
                            .orElseThrow(() ->
                                    new IllegalStateException(
                                            "Prediction not found"));

            // Step 6: Evaluate network rules
            RuleResult result =
                    ruleEngine.evaluateRules(savedMetric, prediction);

            // Step 7: Create alerts for triggered rules
            if (result.isAlertTriggered()) {

                String message = "Network issues detected: "
                        + String.join(", ", result.getTriggeredRules());

                var alert = alertService.createAlert(
                        savedMetric,
                        prediction,
                        message
                );

                String priority = prediction.getOutageProbability() > 80
                        ? "CRITICAL"
                        : "HIGH";

                incidentService.getOrCreateActiveIncident(
                        alert,
                        savedMetric,
                        priority
                );
            }
        }
    }
}