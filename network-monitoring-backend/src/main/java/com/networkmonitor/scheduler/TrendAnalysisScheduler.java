package com.networkmonitor.scheduler;

import com.networkmonitor.tower.entity.Tower;
import com.networkmonitor.tower.repository.TowerRepository;
import com.networkmonitor.trend.service.TrendAnalysisService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientException;

@Component
public class TrendAnalysisScheduler {

    private static final Logger logger =
            LoggerFactory.getLogger(TrendAnalysisScheduler.class);

    private final TowerRepository towerRepository;
    private final TrendAnalysisService trendAnalysisService;

    public TrendAnalysisScheduler(
            TowerRepository towerRepository,
            TrendAnalysisService trendAnalysisService) {
        this.towerRepository = towerRepository;
        this.trendAnalysisService = trendAnalysisService;
    }

    @Scheduled(fixedDelay = 300000, initialDelay = 300000)
    public void refreshTrendAnalyses() {
        for (Tower tower : towerRepository.findByActiveTrue()) {
            try {
                trendAnalysisService.refresh(tower.getTowerId());
            } catch (RestClientException | DataAccessException exception) {
                logger.error(
                        "Trend analysis refresh failed for tower {}",
                        tower.getTowerId(),
                        exception
                );
            }
        }
    }
}
