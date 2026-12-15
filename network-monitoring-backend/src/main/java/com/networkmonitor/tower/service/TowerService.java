package com.networkmonitor.tower.service;

import com.networkmonitor.metrics.repository.MetricRepository;
import com.networkmonitor.prediction.repository.PredictionRepository;
import com.networkmonitor.tower.dto.TowerDashboardDTO;
import com.networkmonitor.tower.entity.Tower;
import com.networkmonitor.tower.repository.TowerRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TowerService {

    private final TowerRepository towerRepository;
    private final MetricRepository metricRepository;
    private final PredictionRepository predictionRepository;

    public List<TowerDashboardDTO> getAllTowers() {

        return towerRepository.findAll()
                .stream()
                .map(this::mapTower)
                .toList();
    }

    private TowerDashboardDTO mapTower(Tower tower) {

        var latestMetric =
                metricRepository
                        .findTopByTowerIdOrderByRecordedAtDesc(
                                tower.getTowerId())
                        .orElse(null);

        var latestPrediction =
                predictionRepository
                        .findLatestPredictionByTowerId(
                                tower.getTowerId())
                        .orElse(null);

        return TowerDashboardDTO.builder()
                .id(tower.getId())
                .towerId(tower.getTowerId())
                .towerName(tower.getTowerName())
                .city(tower.getCity())
                .area(tower.getArea())
                .active(tower.isActive())

                .latency(
                        latestMetric != null
                                ? latestMetric.getLatency()
                                : null)

                .packetLoss(
                        latestMetric != null
                                ? latestMetric.getPacketLoss()
                                : null)

                .cpuUsage(
                        latestMetric != null
                                ? latestMetric.getCpuUsage()
                                : null)

                .memoryUsage(
                        latestMetric != null
                                ? latestMetric.getMemoryUsage()
                                : null)

                .temperature(
                        latestMetric != null
                                ? latestMetric.getTemperature()
                                : null)

                .throughput(
                        latestMetric != null
                                ? latestMetric.getThroughput()
                                : null)

                .jitter(
                        latestMetric != null
                                ? latestMetric.getJitter()
                                : null)

                .outageProbability(
                        latestPrediction != null
                                ? latestPrediction.getOutageProbability()
                                : null)

                .riskLevel(
                        latestPrediction != null
                                ? latestPrediction.getRiskLevel()
                                : null)

                .build();
    }
}
