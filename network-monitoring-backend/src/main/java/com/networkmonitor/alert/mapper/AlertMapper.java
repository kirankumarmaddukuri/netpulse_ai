package com.networkmonitor.alert.mapper;

import com.networkmonitor.alert.dto.AlertDTO;
import com.networkmonitor.alert.entity.Alert;
import org.springframework.stereotype.Component;

@Component
public class AlertMapper {

    public AlertDTO toDTO(Alert alert) {

        return new AlertDTO(
                alert.getId(),
                alert.getNetworkMetric().getTowerId(),
                alert.getNetworkMetric().getTowerName(),
                alert.getNetworkMetric().getLocation(),
                alert.getMessage(),
                alert.getStatus(),
                alert.getCreatedAt(),
                alert.getAcknowledgedAt(),
                alert.getResolvedAt(),
                alert.getPrediction() != null
                        ? alert.getPrediction().getId()
                        : null
        );
    }
}