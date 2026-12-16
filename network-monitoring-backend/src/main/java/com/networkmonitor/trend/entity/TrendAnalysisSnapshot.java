package com.networkmonitor.trend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.CascadeType;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(
        name = "trend_analysis_snapshots",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_trend_analysis_snapshot_tower",
                columnNames = "tower_id"
        )
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TrendAnalysisSnapshot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "tower_id", nullable = false, length = 30)
    private String towerId;

    @Column(nullable = false)
    private LocalDateTime analyzedAt;

    @Column(nullable = false, length = 30)
    private String trendStatus;

    private Boolean anomalyDetected;

    private Boolean anomalyConfirmed;

    private int anomaliesInConfirmationWindow;

    private Double anomalyScore;

    @Column(length = 500)
    private String anomalySummary;

    private int sampleCount;

    private int shortWindowMinutes;

    private int contextWindowMinutes;

    private int forecastHorizonMinutes;

    @OneToMany(
            mappedBy = "snapshot",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    @Builder.Default
    private List<TrendMetricSnapshot> metrics = new ArrayList<>();
}
