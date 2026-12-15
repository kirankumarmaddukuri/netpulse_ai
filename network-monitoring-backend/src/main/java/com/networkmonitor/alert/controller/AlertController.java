
package com.networkmonitor.alert.controller;

import com.networkmonitor.alert.dto.AlertDTO;
import com.networkmonitor.alert.service.AlertService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/alerts")
@CrossOrigin(origins = "http://localhost:5173")
public class AlertController {

    private final AlertService alertService;

    public AlertController(AlertService alertService) {
        this.alertService = alertService;
    }

    // Get all alerts
    @GetMapping
    public List<AlertDTO> getAllAlerts() {
        return alertService.getAllAlerts();
    }

    // Get alerts by tower ID
    @GetMapping("/tower/{towerId}")
    public List<AlertDTO> getAlertsByTower(
            @PathVariable String towerId) {
        return alertService.getAlertsByTower(towerId);
    }
    // Get alerts by incident ID
@GetMapping("/incident/{incidentId}")
public List<AlertDTO> getAlertsByIncident(
        @PathVariable Long incidentId) {
    return alertService.getAlertsByIncidentId(incidentId);
}

    // Get alerts by status
    @GetMapping("/status/{status}")
    public List<AlertDTO> getAlertsByStatus(
            @PathVariable String status) {
        return alertService.getAlertsByStatus(status);
    }

    // Acknowledge an alert
    @PatchMapping("/{id}/acknowledge")
    public AlertDTO acknowledgeAlert(@PathVariable Long id) {
        return alertService.acknowledgeAlert(id);
    }

    // Resolve an alert
    @PatchMapping("/{id}/resolve")
    public AlertDTO resolveAlert(@PathVariable Long id) {
        return alertService.resolveAlert(id);
    }
}
