package com.networkmonitor.prediction.controller;

import com.networkmonitor.prediction.dto.PredictionDTO;
import com.networkmonitor.prediction.mapper.PredictionMapper;
import com.networkmonitor.prediction.repository.PredictionRepository;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/predictions")
@CrossOrigin(origins = "http://localhost:5173")
public class PredictionController {

    private final PredictionRepository predictionRepository;
    private final PredictionMapper predictionMapper;

    public PredictionController(
            PredictionRepository predictionRepository,
            PredictionMapper predictionMapper) {

        this.predictionRepository = predictionRepository;
        this.predictionMapper = predictionMapper;
    }

    // Retrieve all outage predictions
    @GetMapping
    public List<PredictionDTO> getAllPredictions() {

        return predictionRepository.findAllWithNetworkMetric()
                .stream()
                .map(predictionMapper::toDTO)
                .toList();
    }
    @GetMapping("/tower/{towerId}/history")
public List<PredictionDTO> getPredictionHistory(
        @PathVariable String towerId) {

    return predictionRepository
            .findPredictionHistoryByTowerId(towerId)
            .stream()
            .map(predictionMapper::toDTO)
            .toList();
}
}