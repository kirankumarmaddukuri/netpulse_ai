
package com.networkmonitor.metrics.dto;

import lombok.*;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MetricDTO {

    private Long id;

    private String towerId;

    private String towerName;

    private String location;

    private double latency;

    private double jitter;

    private double packetLoss;

    private double throughput;

    private double cpuUsage;

    private double memoryUsage;

    private double temperature;

    private int alarmCount;

    private LocalDateTime recordedAt;
}
