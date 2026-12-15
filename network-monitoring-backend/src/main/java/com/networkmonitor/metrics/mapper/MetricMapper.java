
package com.networkmonitor.metrics.mapper;

import com.networkmonitor.metrics.dto.MetricDTO;
import com.networkmonitor.metrics.entity.NetworkMetric;

import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class MetricMapper {

    public NetworkMetric toEntity(MetricDTO dto) {

        return NetworkMetric.builder()
                .id(dto.getId())
                .towerId(dto.getTowerId())
                .towerName(dto.getTowerName())
                .location(dto.getLocation())
                .latency(dto.getLatency())
                .jitter(dto.getJitter())
                .packetLoss(dto.getPacketLoss())
                .throughput(dto.getThroughput())
                .cpuUsage(dto.getCpuUsage())
                .memoryUsage(dto.getMemoryUsage())
                .temperature(dto.getTemperature())
                .alarmCount(dto.getAlarmCount())
                .recordedAt(
                        dto.getRecordedAt() != null
                                ? dto.getRecordedAt()
                                : LocalDateTime.now()
                )
                .build();
    }

    public MetricDTO toDTO(NetworkMetric metric) {

        return MetricDTO.builder()
                .id(metric.getId())
                .towerId(metric.getTowerId())
                .towerName(metric.getTowerName())
                .location(metric.getLocation())
                .latency(metric.getLatency())
                .jitter(metric.getJitter())
                .packetLoss(metric.getPacketLoss())
                .throughput(metric.getThroughput())
                .cpuUsage(metric.getCpuUsage())
                .memoryUsage(metric.getMemoryUsage())
                .temperature(metric.getTemperature())
                .alarmCount(metric.getAlarmCount())
                .recordedAt(metric.getRecordedAt())
                .build();
    }
}
