package com.networkmonitor.prediction.dto;

import lombok.*;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PredictionDTO {

    private Long id;

    private Long networkMetricId;

    private String towerId;

    private String towerName;

    private double outageProbability;

    private String riskLevel;

    private String modelVersion;

    private LocalDateTime predictedAt;
}