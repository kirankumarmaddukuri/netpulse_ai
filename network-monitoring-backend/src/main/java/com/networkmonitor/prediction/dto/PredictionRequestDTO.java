package com.networkmonitor.prediction.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PredictionRequestDTO {

    @JsonProperty("tower_id")
    private String towerId;

    private double latency;

    private double jitter;

    @JsonProperty("packet_loss")
    private double packetLoss;

    private double throughput;

    @JsonProperty("cpu_usage")
    private double cpuUsage;

    @JsonProperty("memory_usage")
    private double memoryUsage;

    private double temperature;

    @JsonProperty("alarm_count")
    private int alarmCount;
}
