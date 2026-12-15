
package com.networkmonitor.metrics.entity;

import com.networkmonitor.prediction.entity.OutagePrediction;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import com.networkmonitor.tower.entity.Tower;
@Entity
@Table(name = "network_metrics")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NetworkMetric {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String towerId;

    @Column(nullable = false)
    private String towerName;

    private String location;

    private double latency;

    private double jitter;

    private double packetLoss;

    private double throughput;

    private double cpuUsage;

    private double memoryUsage;

    private double temperature;

    private int alarmCount;

    @Column(nullable = false)
    private LocalDateTime recordedAt;

    @OneToOne(mappedBy = "networkMetric", fetch = FetchType.LAZY)
    private OutagePrediction outagePrediction;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tower_fk_id", nullable = false)
    private Tower tower;
}
