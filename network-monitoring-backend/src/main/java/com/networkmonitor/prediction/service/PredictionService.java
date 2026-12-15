package com.networkmonitor.prediction.service;

import com.networkmonitor.metrics.entity.NetworkMetric;
import com.networkmonitor.prediction.client.MLServiceClient;
import com.networkmonitor.prediction.dto.PredictionRequestDTO;
import com.networkmonitor.prediction.dto.PredictionResponseDTO;
import com.networkmonitor.prediction.entity.OutagePrediction;
import com.networkmonitor.prediction.repository.PredictionRepository;

import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class PredictionService {

    private final MLServiceClient mlServiceClient;
    private final PredictionRepository predictionRepository;

    public PredictionService(
            MLServiceClient mlServiceClient,
            PredictionRepository predictionRepository) {

        this.mlServiceClient = mlServiceClient;
        this.predictionRepository = predictionRepository;
    }

    public PredictionResponseDTO predictOutage(NetworkMetric metric) {

        // Step 1: Convert NetworkMetric into ML request DTO
        PredictionRequestDTO request = new PredictionRequestDTO(
                metric.getTowerId(),
                metric.getLatency(),
                metric.getJitter(),
                metric.getPacketLoss(),
                metric.getThroughput(),
                metric.getCpuUsage(),
                metric.getMemoryUsage(),
                metric.getTemperature(),
                metric.getAlarmCount()
        );
        System.out.println("ML Request: " + request);

        // Step 2: Call Python ML service
        PredictionResponseDTO response =
                mlServiceClient.predictOutage(request);

        // Step 3: Build prediction entity
        OutagePrediction prediction = OutagePrediction.builder()
                .networkMetric(metric)
                .outageProbability(response.getOutageProbability())
                .riskLevel(response.getRiskLevel())
                .modelVersion(response.getModelVersion())
                .predictedAt(LocalDateTime.now())
                .build();

        // Step 4: Save prediction
        predictionRepository.save(prediction);

        // Step 5: Return prediction result
        return response;
    }
}