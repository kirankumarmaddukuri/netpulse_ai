
package com.networkmonitor.scheduler;

import com.networkmonitor.monitoring.MonitoringOrchestrator;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class MonitoringScheduler {

    private static final Logger logger =
            LoggerFactory.getLogger(MonitoringScheduler.class);

    private final MonitoringOrchestrator monitoringOrchestrator;

    public MonitoringScheduler(
            MonitoringOrchestrator monitoringOrchestrator) {
        this.monitoringOrchestrator = monitoringOrchestrator;
    }

    @Scheduled(fixedRate = 50000)
    public void runMonitoring() {

        try {
            logger.info("Starting network monitoring cycle");

            monitoringOrchestrator.runMonitoringCycle();

            logger.info("Network monitoring cycle completed");

        } catch (Exception exception) {
            logger.error(
                    "Network monitoring cycle failed",
                    exception
            );
        }
    }
}
