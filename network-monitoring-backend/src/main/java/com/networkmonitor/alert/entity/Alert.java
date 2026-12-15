package com.networkmonitor.alert.entity;

import com.networkmonitor.metrics.entity.NetworkMetric;
import com.networkmonitor.prediction.entity.OutagePrediction;
import com.networkmonitor.incident.entity.Incident;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "alerts")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Alert {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Many alerts can belong to one network metric
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "network_metric_id", nullable = false)
    private NetworkMetric networkMetric;

    // An alert may or may not be associated with an ML prediction
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "prediction_id", unique = true)
    private OutagePrediction prediction;

    // An alert may be assigned to an incident later
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "incident_id")
    private Incident incident;

    @Column(nullable = false, length = 500)
    private String message;

    @Column(nullable = false, length = 20)
    private String status;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    private LocalDateTime acknowledgedAt;

    private LocalDateTime resolvedAt;
}