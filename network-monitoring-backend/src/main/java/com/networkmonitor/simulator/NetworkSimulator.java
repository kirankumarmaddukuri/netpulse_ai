
package com.networkmonitor.simulator;

import com.networkmonitor.metrics.entity.NetworkMetric;
import com.networkmonitor.tower.entity.Tower;
import com.networkmonitor.tower.repository.TowerRepository;

import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;

@Component
public class NetworkSimulator {

    private final Random random = new Random();

    private final TowerRepository towerRepository;

    public NetworkSimulator(TowerRepository towerRepository) {
        this.towerRepository = towerRepository;
    }

    public List<NetworkMetric> generateMetrics() {

        List<Tower> activeTowers =
                towerRepository.findByActiveTrue();

        return activeTowers.stream()
                .map(this::generateMetric)
                .toList();
    }

    private NetworkMetric generateMetric(Tower tower) {

        Scenario scenario = generateScenario();

        double latency;
        double jitter;
        double packetLoss;
        double throughput;
        double cpuUsage;
        double memoryUsage;
        double temperature;
        int alarmCount;

        switch (scenario) {

            case NORMAL -> {
                latency = random.nextDouble(30, 150);
                jitter = random.nextDouble(1, 20);
                packetLoss = random.nextDouble(0, 2);
                throughput = random.nextDouble(50, 150);
                cpuUsage = random.nextDouble(20, 75);
                memoryUsage = random.nextDouble(30, 75);
                temperature = random.nextDouble(35, 65);
                alarmCount = random.nextInt(0, 3);
            }

            case CONGESTION -> {
                latency = random.nextDouble(210, 350);
                jitter = random.nextDouble(20, 60);
                packetLoss = random.nextDouble(2, 5);
                throughput = random.nextDouble(10, 45);
                cpuUsage = random.nextDouble(65, 90);
                memoryUsage = random.nextDouble(65, 90);
                temperature = random.nextDouble(55, 75);
                alarmCount = random.nextInt(3, 8);
            }

            case HIGH_CPU -> {
                latency = random.nextDouble(100, 200);
                jitter = random.nextDouble(10, 35);
                packetLoss = random.nextDouble(1, 4);
                throughput = random.nextDouble(30, 100);
                cpuUsage = random.nextDouble(91, 100);
                memoryUsage = random.nextDouble(65, 95);
                temperature = random.nextDouble(65, 85);
                alarmCount = random.nextInt(4, 10);
            }

            case OVERHEATING -> {
                latency = random.nextDouble(100, 190);
                jitter = random.nextDouble(10, 30);
                packetLoss = random.nextDouble(1, 4);
                throughput = random.nextDouble(30, 100);
                cpuUsage = random.nextDouble(70, 90);
                memoryUsage = random.nextDouble(60, 85);
                temperature = random.nextDouble(90, 110);
                alarmCount = random.nextInt(3, 8);
            }

            case OUTAGE -> {
                latency = random.nextDouble(300, 800);
                jitter = random.nextDouble(50, 120);
                packetLoss = random.nextDouble(10, 40);
                throughput = random.nextDouble(0, 5);
                cpuUsage = random.nextDouble(91, 100);
                memoryUsage = random.nextDouble(80, 100);
                temperature = random.nextDouble(75, 100);
                alarmCount = random.nextInt(8, 20);
            }

            default -> throw new IllegalStateException(
                    "Unexpected scenario: " + scenario
            );
        }

        return NetworkMetric.builder()
                .tower(tower)
                .towerId(tower.getTowerId())
                .towerName(tower.getTowerName())
                .location(tower.getCity())
                .latency(latency)
                .jitter(jitter)
                .packetLoss(packetLoss)
                .throughput(throughput)
                .cpuUsage(cpuUsage)
                .memoryUsage(memoryUsage)
                .temperature(temperature)
                .alarmCount(alarmCount)
                .recordedAt(LocalDateTime.now())
                .build();
    }

    private Scenario generateScenario() {

        double value = random.nextDouble();

        if (value < 0.035) {
            return Scenario.OUTAGE;
        } else if (value < 0.135) {
            return Scenario.CONGESTION;
        } else if (value < 0.185) {
            return Scenario.HIGH_CPU;
        } else if (value < 0.235) {
            return Scenario.OVERHEATING;
        }

        return Scenario.NORMAL;
    }

    private enum Scenario {
        NORMAL,
        CONGESTION,
        HIGH_CPU,
        OVERHEATING,
        OUTAGE
    }
}
