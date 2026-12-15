package com.networkmonitor.prediction.mapper;

import com.networkmonitor.prediction.dto.PredictionDTO;
import com.networkmonitor.prediction.entity.OutagePrediction;

import org.springframework.stereotype.Component;

@Component
public class PredictionMapper {

    public PredictionDTO toDTO(OutagePrediction prediction) {

        return PredictionDTO.builder()
                .id(prediction.getId())
                .networkMetricId(
                        prediction.getNetworkMetric().getId())
                .towerId(
                        prediction.getNetworkMetric().getTowerId())
                .towerName(
                        prediction.getNetworkMetric().getTowerName())
                .outageProbability(
                        prediction.getOutageProbability())
                .riskLevel(
                        prediction.getRiskLevel())
                .modelVersion(
                        prediction.getModelVersion())
                .predictedAt(
                        prediction.getPredictedAt())
                .build();
    }
}