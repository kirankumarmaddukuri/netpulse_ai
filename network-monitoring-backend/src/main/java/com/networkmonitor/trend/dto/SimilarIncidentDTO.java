package com.networkmonitor.trend.dto;

import java.time.LocalDateTime;

public record SimilarIncidentDTO(
        String incidentNumber,
        String towerId,
        String towerName,
        String priority,
        String status,
        LocalDateTime openedAt,
        double similarityPercent,
        int outcomeHorizonMinutes
) {
}
