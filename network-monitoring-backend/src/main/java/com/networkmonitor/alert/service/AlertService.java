
package com.networkmonitor.alert.service;

import com.networkmonitor.alert.dto.AlertDTO;
import com.networkmonitor.alert.entity.Alert;
import com.networkmonitor.alert.mapper.AlertMapper;
import com.networkmonitor.alert.repository.AlertRepository;
import com.networkmonitor.common.exception.ResourceNotFoundException;
import com.networkmonitor.metrics.entity.NetworkMetric;
import com.networkmonitor.prediction.entity.OutagePrediction;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.networkmonitor.incident.service.IncidentService;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class AlertService {

    private final AlertRepository alertRepository;
    private final AlertMapper alertMapper;
    private final IncidentService incidentService;

    public AlertService(
            AlertRepository alertRepository,
            AlertMapper alertMapper,
            IncidentService incidentService) {
        this.alertRepository = alertRepository;
        this.alertMapper = alertMapper;
        this.incidentService=incidentService;
    }

    // Create and save a new alert
    @Transactional
    public Alert createAlert(
            NetworkMetric metric,
            OutagePrediction prediction,
            String message) {

        // Check whether an equivalent active alert already exists
        var existingAlert = alertRepository
                .findFirstByNetworkMetricTowerIdAndMessageAndStatusIn(
                        metric.getTowerId(),
                        message,
                        List.of("ACTIVE", "ACKNOWLEDGED")
                );

        if (existingAlert.isPresent()) {
            return existingAlert.get();
        }

        Alert alert = Alert.builder()
                .networkMetric(metric)
                .prediction(prediction)
                .message(message)
                .status("ACTIVE")
                .createdAt(LocalDateTime.now())
                .build();

        return alertRepository.save(alert);
    }

    @Transactional
    public Alert createTrendAlert(NetworkMetric metric, String message) {
        var existingAlert = alertRepository
                .findFirstByNetworkMetricTowerIdAndMessageAndStatusIn(
                        metric.getTowerId(),
                        message,
                        List.of("ACTIVE", "ACKNOWLEDGED")
                );

        if (existingAlert.isPresent()) {
            return existingAlert.get();
        }

        Alert alert = Alert.builder()
                .networkMetric(metric)
                .message(message)
                .status("ACTIVE")
                .createdAt(LocalDateTime.now())
                .build();

        return alertRepository.save(alert);
    }

    // Retrieve all alerts
    @Transactional(readOnly = true)
    public List<AlertDTO> getAllAlerts() {

        return alertRepository.findAll()
                .stream()
                .map(alertMapper::toDTO)
                .toList();
    }

    // Retrieve alerts for a particular tower
    @Transactional(readOnly = true)
    public List<AlertDTO> getAlertsByTower(String towerId) {

        return alertRepository.findByNetworkMetricTowerId(towerId)
                .stream()
                .map(alertMapper::toDTO)
                .toList();
    }

    // Retrieve alerts by status
    @Transactional(readOnly = true)
    public List<AlertDTO> getAlertsByStatus(String status) {

        return alertRepository.findByStatus(status)
                .stream()
                .map(alertMapper::toDTO)
                .toList();
    }

    // Acknowledge an alert
    @Transactional
    public AlertDTO acknowledgeAlert(Long alertId) {

        Alert alert = alertRepository.findById(alertId)
                .orElseThrow(() ->
                        new RuntimeException("Alert not found"));

        if ("RESOLVED".equals(alert.getStatus())) {
            throw new IllegalStateException(
                    "Cannot acknowledge a resolved alert");
        }

        alert.setStatus("ACKNOWLEDGED");
        alert.setAcknowledgedAt(LocalDateTime.now());

        Alert savedAlert = alertRepository.save(alert);

        return alertMapper.toDTO(savedAlert);
    }

    // Resolve an alert
    @Transactional
    public AlertDTO resolveAlert(Long alertId) {

        Alert alert = alertRepository.findById(alertId)
                .orElseThrow(() ->
                new ResourceNotFoundException("Alert not found"));

        if ("RESOLVED".equals(alert.getStatus())) {
            throw new IllegalStateException(
                    "Alert is already resolved");
        }

        alert.setStatus("RESOLVED");
        alert.setResolvedAt(LocalDateTime.now());

        Alert savedAlert = alertRepository.save(alert);
        if (savedAlert.getIncident() != null) {

            incidentService.resolveIncidentIfAllAlertsResolved(
                    savedAlert.getIncident().getId()
            );
        }

        return alertMapper.toDTO(savedAlert);
    }
    // Retrieve alerts for a particular incident
@Transactional(readOnly = true)
public List<AlertDTO> getAlertsByIncidentId(Long incidentId) {

    return alertRepository.findByIncidentId(incidentId)
            .stream()
            .map(alertMapper::toDTO)
            .toList();
}
}
