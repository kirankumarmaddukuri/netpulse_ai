
package com.networkmonitor.genai.service;

import com.networkmonitor.alert.entity.Alert;
import com.networkmonitor.alert.repository.AlertRepository;
import com.networkmonitor.common.exception.ResourceNotFoundException;
import com.networkmonitor.genai.client.GeminiClient;
import com.networkmonitor.genai.dto.GeminiResponseDTO;
import com.networkmonitor.incident.entity.Incident;
import com.networkmonitor.incident.repository.IncidentRepository;
import com.networkmonitor.report.service.ReportService;

import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class GeminiService {

    private final GeminiClient geminiClient;
    private final IncidentRepository incidentRepository;
    private final AlertRepository alertRepository;
    private final ReportService reportService;

    @Value("${gemini.api.model}")
    private String modelName;

    public GeminiResponseDTO generateIncidentReport(Long incidentId) {

        String prompt = buildIncidentPrompt(incidentId);

        String generatedReport = geminiClient.generateContent(prompt);

        reportService.saveReport(
                incidentId,
                generatedReport,
                modelName
        );

        return GeminiResponseDTO.builder()
                .generatedReport(generatedReport)
                .build();
    }

    @Transactional(readOnly = true)
    public String buildIncidentPrompt(Long incidentId) {

        Incident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Incident not found: " + incidentId));

        List<Alert> alerts = alertRepository.findByIncidentId(incidentId);

        if (alerts.isEmpty()) {
            throw new IllegalStateException(
                    "Cannot generate report because this incident has no alerts");
        }

        StringBuilder context = new StringBuilder();

        context.append("INCIDENT DETAILS\n");
        context.append("Incident Number: ")
                .append(incident.getIncidentNumber()).append("\n");

        context.append("Tower ID: ")
                .append(incident.getTowerId()).append("\n");

        context.append("Tower Name: ")
                .append(incident.getTowerName()).append("\n");

        context.append("Priority: ")
                .append(incident.getPriority()).append("\n");

        context.append("Status: ")
                .append(incident.getStatus()).append("\n");

        context.append("Opened At: ")
                .append(incident.getOpenedAt()).append("\n");

        context.append("Resolved At: ")
                .append(incident.getResolvedAt()).append("\n\n");

        context.append("ASSOCIATED ALERTS AND NETWORK DATA\n");

        for (Alert alert : alerts) {

            context.append("\nAlert ID: ")
                    .append(alert.getId()).append("\n");

            context.append("Alert Message: ")
                    .append(alert.getMessage()).append("\n");

            context.append("Alert Status: ")
                    .append(alert.getStatus()).append("\n");

            context.append("Alert Created At: ")
                    .append(alert.getCreatedAt()).append("\n");

            var metric = alert.getNetworkMetric();

            context.append("Network Metrics:\n");

            context.append("Latency: ")
                    .append(metric.getLatency()).append(" ms\n");

            context.append("Jitter: ")
                    .append(metric.getJitter()).append(" ms\n");

            context.append("Packet Loss: ")
                    .append(metric.getPacketLoss()).append("%\n");

            context.append("Throughput: ")
                    .append(metric.getThroughput()).append("\n");

            context.append("CPU Usage: ")
                    .append(metric.getCpuUsage()).append("%\n");

            context.append("Memory Usage: ")
                    .append(metric.getMemoryUsage()).append("%\n");

            context.append("Temperature: ")
                    .append(metric.getTemperature()).append("\n");

            context.append("Alarm Count: ")
                    .append(metric.getAlarmCount()).append("\n");

            context.append("Recorded At: ")
                    .append(metric.getRecordedAt()).append("\n");

            if (alert.getPrediction() != null) {

                var prediction = alert.getPrediction();

                context.append("ML Prediction:\n");

                context.append("Outage Probability: ")
                        .append(prediction.getOutageProbability() * 100)
                        .append("%\n");

                context.append("Risk Level: ")
                        .append(prediction.getRiskLevel()).append("\n");

                context.append("Model Version: ")
                        .append(prediction.getModelVersion()).append("\n");
            }
        }

        return """
                You are an expert telecommunications network operations analyst.

                Analyze the following network incident using only the supplied data.

                STRICT DATA ACCURACY RULES:
                
                1. Use only the supplied incident, alert, metric and prediction data.
                
                2. Preserve the exact relationship between each Alert ID
                   and its corresponding network measurements.
                
                3. Never combine measurements from different alerts.
                
                4. Compare measurements accurately:
                   - Identify which values increased.
                   - Identify which values decreased.
                   - Identify which values remained approximately stable.
                
                5. Do not claim that a metric reached its peak unless
                   the supplied data supports that conclusion.
                
                6. Do not claim reduced throughput without a baseline
                   or sufficient comparative evidence.
                
                7. Clearly distinguish:
                   - Observed facts
                   - Possible causes
                   - Unknown information
                
                8. Do not invent customer counts, financial losses,
                   hardware failures or confirmed root causes.
                
                9. If data is insufficient, explicitly state that
                   the conclusion cannot be established.

                Generate a professional technical incident report with these sections:

                1. EXECUTIVE SUMMARY
                Summarize the incident, affected tower, severity and current status.

                2. ROOT CAUSE ANALYSIS
                Analyze the metrics, alerts and ML predictions.
                Identify likely causes, clearly stating uncertainty where applicable.

                3. BUSINESS IMPACT
                Explain potential network and customer impact.
                Do not invent customer counts or financial losses.

                4. RECOMMENDED ACTIONS
                Provide prioritized, practical troubleshooting and recovery actions.

                Format the response as valid Markdown, not as plain text containing
                Markdown markers. Use a space after each heading marker (for example,
                "## 1. Executive Summary"), use "- " for bullet lists, and use bold
                only for short field labels. Do not wrap the report in a code fence.

                INCIDENT CONTEXT:
                """ + context;
    }
}
