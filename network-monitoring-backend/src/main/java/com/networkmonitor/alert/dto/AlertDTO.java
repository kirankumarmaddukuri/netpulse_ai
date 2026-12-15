package com.networkmonitor.alert.dto;

import java.time.LocalDateTime;

public record AlertDTO(
        Long id,
        String towerId,
        String towerName,
        String location,
        String message,
        String status,
        LocalDateTime createdAt,
        LocalDateTime acknowledgedAt,
        LocalDateTime resolvedAt,
        Long predictionId
) {
}