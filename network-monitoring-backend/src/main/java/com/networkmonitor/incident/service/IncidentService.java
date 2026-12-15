package com.networkmonitor.incident.service;

import com.networkmonitor.alert.entity.Alert;
import com.networkmonitor.alert.repository.AlertRepository;
import com.networkmonitor.incident.entity.Incident;
import com.networkmonitor.incident.repository.IncidentRepository;

import com.networkmonitor.metrics.entity.NetworkMetric;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.networkmonitor.metrics.entity.NetworkMetric;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import com.networkmonitor.incident.dto.IncidentDTO;
import com.networkmonitor.incident.mapper.IncidentMapper;
import org.springframework.transaction.annotation.Transactional;
import java.util.stream.Collectors;
import java.time.LocalDateTime;
@Service
public class IncidentService {

    private final IncidentRepository incidentRepository;
    private final AlertRepository alertRepository;
    private final IncidentMapper incidentMapper;

    public IncidentService(
            IncidentRepository incidentRepository,
            AlertRepository alertRepository,
            IncidentMapper incidentMapper) {

        this.incidentRepository = incidentRepository;
        this.alertRepository = alertRepository;
        this.incidentMapper = incidentMapper;
    }

    // Create a new incident for a tower
    @Transactional
    public Incident createIncident(
            String towerId,
            String towerName,
            String priority) {

        Incident incident = Incident.builder()
                .incidentNumber("INC-" + UUID.randomUUID()
                        .toString().substring(0, 8).toUpperCase())
                .towerId(towerId)
                .towerName(towerName)
                .priority(priority)
                .status("OPEN")
                .openedAt(LocalDateTime.now())
                .build();

        return incidentRepository.save(incident);
    }

    // Attach an alert to an incident
    @Transactional
    public Alert assignAlertToIncident(
            Long alertId,
            Long incidentId) {

        Alert alert = alertRepository.findById(alertId)
                .orElseThrow(() ->
                        new RuntimeException("Alert not found"));

        Incident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() ->
                        new RuntimeException("Incident not found"));

        alert.setIncident(incident);

        return alertRepository.save(alert);
    }

    // Retrieve all incidents
    @Transactional(readOnly = true)
    public List<IncidentDTO> getAllIncidents() {

        return incidentRepository.findAll()
                .stream()
                .map(incidentMapper::toDTO)
                .collect(Collectors.toList());
    }

    // Retrieve incidents for a tower
    @Transactional(readOnly = true)
    public List<IncidentDTO> getIncidentsByTower(String towerId) {

        return incidentRepository.findByTowerId(towerId)
                .stream()
                .map(incidentMapper::toDTO)
                .collect(Collectors.toList());
    }

    // Retrieve incidents by status
    @Transactional(readOnly = true)
    public List<IncidentDTO> getIncidentsByStatus(String status) {

        return incidentRepository.findByStatus(status)
                .stream()
                .map(incidentMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public Incident getOrCreateActiveIncident(
            Alert alert,
            NetworkMetric metric,
            String priority) {

        String towerId = metric.getTowerId();
        String towerName = metric.getTowerName();

        Incident incident = incidentRepository
                .findFirstByTowerIdAndStatusIn(
                        towerId,
                        List.of("OPEN", "INVESTIGATING")
                )
                .orElseGet(() -> createIncident(
                        towerId,
                        towerName,
                        priority
                ));

        alert.setIncident(incident);

        alertRepository.save(alert);

        return incident;
    }


    @Transactional
    public IncidentDTO updateIncidentStatus(
            Long incidentId,
            String newStatus) {

        Incident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() ->
                        new RuntimeException("Incident not found"));

        String currentStatus = incident.getStatus();
        String targetStatus = newStatus.toUpperCase();

        // Prevent invalid status values
        if (!List.of("OPEN", "INVESTIGATING", "RESOLVED")
                .contains(targetStatus)) {
            throw new IllegalArgumentException("Invalid incident status");
        }

        // Validate allowed transitions
        boolean validTransition =
                ("OPEN".equals(currentStatus)
                        && "INVESTIGATING".equals(targetStatus))
                        ||
                        ("INVESTIGATING".equals(currentStatus)
                                && "RESOLVED".equals(targetStatus));

        if (!validTransition) {
            throw new IllegalStateException(
                    "Invalid incident transition: "
                            + currentStatus + " -> " + targetStatus
            );
        }

        // An incident can only be manually resolved
        // when all its alerts are resolved
        if ("RESOLVED".equals(targetStatus)) {

            List<Alert> alerts =
                    alertRepository.findByIncidentId(incidentId);

            boolean allResolved = !alerts.isEmpty()
                    && alerts.stream()
                    .allMatch(alert ->
                            "RESOLVED".equals(alert.getStatus()));

            if (!allResolved) {
                throw new IllegalStateException(
                        "Cannot resolve incident while alerts are unresolved"
                );
            }

            incident.setResolvedAt(LocalDateTime.now());
        }

        incident.setStatus(targetStatus);

        Incident savedIncident = incidentRepository.save(incident);

        return incidentMapper.toDTO(savedIncident);
    }


    @Transactional
    public void resolveIncidentIfAllAlertsResolved(Long incidentId) {

        Incident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() ->
                        new RuntimeException("Incident not found"));

        List<Alert> alerts =
                alertRepository.findByIncidentId(incidentId);

        if (alerts.isEmpty()) {
            return;
        }

        boolean allResolved = alerts.stream()
                .allMatch(alert ->
                        "RESOLVED".equals(alert.getStatus()));

        if (allResolved &&
                !"RESOLVED".equals(incident.getStatus())) {

            incident.setStatus("RESOLVED");
            incident.setResolvedAt(LocalDateTime.now());

            incidentRepository.save(incident);
        }
    }
    @Transactional(readOnly = true)
    public IncidentDTO getIncidentById(Long incidentId) {

        Incident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() ->
                        new RuntimeException("Incident not found"));

        return incidentMapper.toDTO(incident);
    }

    
}