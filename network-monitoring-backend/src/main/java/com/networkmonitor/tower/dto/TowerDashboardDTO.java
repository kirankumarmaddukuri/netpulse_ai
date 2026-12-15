package com.networkmonitor.tower.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TowerDashboardDTO {

    private Long id;

    private String towerId;
    private String towerName;

    private String city;
    private String area;

    private boolean active;

    private Double latency;
    private Double packetLoss;
    private Double cpuUsage;
    private Double memoryUsage;
    private Double temperature;
    private Double throughput;
    private Double jitter;

    private Double outageProbability;
    private String riskLevel;
}