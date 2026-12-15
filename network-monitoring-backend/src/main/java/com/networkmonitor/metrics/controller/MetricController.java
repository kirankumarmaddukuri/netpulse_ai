package com.networkmonitor.metrics.controller;

import com.networkmonitor.metrics.dto.MetricDTO;
import com.networkmonitor.metrics.service.MetricService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/metrics")
@CrossOrigin(origins = "http://localhost:5173")
public class MetricController {

    private final MetricService metricService;

    public MetricController(MetricService metricService) {
        this.metricService = metricService;
    }

    // Save a network metric
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MetricDTO saveMetric(@RequestBody MetricDTO metricDTO) {
        return metricService.saveMetric(metricDTO);
    }

    // Get all network metrics
    @GetMapping
    public List<MetricDTO> getAllMetrics() {
        return metricService.getAllMetrics();
    }
    @GetMapping("/tower/{towerId}")
public List<MetricDTO> getMetricsByTower(
        @PathVariable String towerId) {

    return metricService.getMetricsByTower(towerId);
}

}