package com.networkmonitor.metrics.service;

import com.networkmonitor.metrics.dto.MetricDTO;
import com.networkmonitor.metrics.entity.NetworkMetric;
import com.networkmonitor.metrics.mapper.MetricMapper;
import com.networkmonitor.metrics.repository.MetricRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MetricService {

    private final MetricRepository metricRepository;
    private final MetricMapper metricMapper;

    public MetricService(
            MetricRepository metricRepository,
            MetricMapper metricMapper) {

        this.metricRepository = metricRepository;
        this.metricMapper = metricMapper;
    }

    @Transactional
    public MetricDTO saveMetric(MetricDTO metricDTO) {

        NetworkMetric metric = metricMapper.toEntity(metricDTO);

        NetworkMetric savedMetric = metricRepository.save(metric);

        return metricMapper.toDTO(savedMetric);
    }

    public List<MetricDTO> getAllMetrics() {

        return metricRepository.findAll()
                .stream()
                .map(metricMapper::toDTO)
                .toList();
    }
    @Transactional(readOnly = true)
public List<MetricDTO> getMetricsByTower(String towerId) {

    return metricRepository.findByTowerId(towerId)
            .stream()
            .map(metricMapper::toDTO)
            .toList();
}

}