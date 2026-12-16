package com.networkmonitor.trend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "trend_metric_snapshots")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TrendMetricSnapshot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "snapshot_id", nullable = false)
    private TrendAnalysisSnapshot snapshot;

    @Column(nullable = false, length = 40)
    private String metric;

    @Column(length = 20)
    private String unit;

    private Double shortWindowChangePercent;

    private Double contextWindowChangePercent;

    @Column(nullable = false, length = 30)
    private String shortWindowDirection;

    @Column(nullable = false, length = 30)
    private String contextWindowDirection;

    private Integer forecastMinutes;

    private Double forecastValue;

    private LocalDateTime forecastAt;
}
