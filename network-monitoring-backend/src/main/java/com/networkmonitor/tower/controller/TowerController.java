package com.networkmonitor.tower.controller;

import com.networkmonitor.tower.dto.TowerDashboardDTO;
import com.networkmonitor.tower.service.TowerService;
import com.networkmonitor.tower.entity.Tower;
import com.networkmonitor.tower.repository.TowerRepository;
import com.networkmonitor.trend.dto.TrendAnalysisDTO;
import com.networkmonitor.trend.service.TrendAnalysisService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/towers")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class TowerController {

    private final TowerRepository towerRepository;

    private final TowerService towerService;
    private final TrendAnalysisService trendAnalysisService;

    @GetMapping
    public List<TowerDashboardDTO> getAllTowers() {
        return towerService.getAllTowers();
    }

    @GetMapping("/{towerId}")
    public Tower getTowerById(
            @PathVariable String towerId) {

        return towerRepository.findByTowerId(towerId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Tower not found: " + towerId));
    }

    @GetMapping("/{towerId}/trend-analysis")
    public TrendAnalysisDTO getTrendAnalysis(
            @PathVariable String towerId) {
        return trendAnalysisService.analyze(towerId);
    }
}