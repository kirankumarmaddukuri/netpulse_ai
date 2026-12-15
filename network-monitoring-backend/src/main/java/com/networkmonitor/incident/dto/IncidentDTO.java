package com.networkmonitor.incident.dto;

import java.time.LocalDateTime;

public record IncidentDTO(
        Long id,
        String incidentNumber,
        String towerId,
        String towerName,
        String priority,
        String status,
        LocalDateTime openedAt,
        LocalDateTime resolvedAt,
        Long alertCount
) {
}