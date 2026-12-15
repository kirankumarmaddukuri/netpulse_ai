package com.networkmonitor.incident.mapper;

import com.networkmonitor.incident.dto.IncidentDTO;
import com.networkmonitor.incident.entity.Incident;
import org.springframework.stereotype.Component;

@Component
public class IncidentMapper {

    public IncidentDTO toDTO(Incident incident) {

        return new IncidentDTO(
                incident.getId(),
                incident.getIncidentNumber(),
                incident.getTowerId(),
                incident.getTowerName(),
                incident.getPriority(),
                incident.getStatus(),
                incident.getOpenedAt(),
                incident.getResolvedAt(),
                (long) incident.getAlerts().size()
        );
    }
}