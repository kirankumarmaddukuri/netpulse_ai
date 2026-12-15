
package com.networkmonitor.prediction.entity;

import com.networkmonitor.metrics.entity.NetworkMetric;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "outage_predictions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OutagePrediction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "network_metric_id", nullable = false, unique = true)
    private NetworkMetric networkMetric;

    @Column(nullable = false)
    private double outageProbability;

    @Column(nullable = false, length = 20)
    private String riskLevel;

    @Column(nullable = false, length = 20)
    private String modelVersion;

    @Column(nullable = false)
    private LocalDateTime predictedAt;
}
