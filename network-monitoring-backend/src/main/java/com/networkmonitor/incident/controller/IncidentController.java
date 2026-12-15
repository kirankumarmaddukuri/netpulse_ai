
package com.networkmonitor.incident.controller;

import com.networkmonitor.incident.dto.IncidentDTO;
import com.networkmonitor.incident.service.IncidentService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/incidents")
@CrossOrigin(origins = "http://localhost:5173")
public class IncidentController {

    private final IncidentService incidentService;

    public IncidentController(IncidentService incidentService) {
        this.incidentService = incidentService;
    }

    // Retrieve all incidents
    @GetMapping
    public List<IncidentDTO> getAllIncidents() {
        return incidentService.getAllIncidents();
    }

    // Retrieve incidents for a particular tower
    @GetMapping("/tower/{towerId}")
    public List<IncidentDTO> getIncidentsByTower(
            @PathVariable String towerId) {

        return incidentService.getIncidentsByTower(towerId);
    }

    // Retrieve incidents by status
    @GetMapping("/status/{status}")
    public List<IncidentDTO> getIncidentsByStatus(
            @PathVariable String status) {

        return incidentService.getIncidentsByStatus(status);
    }
    // Retrieve incident by ID
    @GetMapping("/{incidentId}")
    public IncidentDTO getIncidentById(
            @PathVariable Long incidentId) {

        return incidentService.getIncidentById(incidentId);
    }
    // Update incident status
@PatchMapping("/{incidentId}/status")
public IncidentDTO updateIncidentStatus(
        @PathVariable Long incidentId,
        @RequestParam String status) {

    return incidentService.updateIncidentStatus(
            incidentId,
            status);
}
}
