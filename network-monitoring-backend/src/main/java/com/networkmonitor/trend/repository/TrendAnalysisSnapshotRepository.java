package com.networkmonitor.trend.repository;

import com.networkmonitor.trend.entity.TrendAnalysisSnapshot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;

import java.util.Optional;

public interface TrendAnalysisSnapshotRepository
        extends JpaRepository<TrendAnalysisSnapshot, Long> {

    @EntityGraph(attributePaths = "metrics")
    Optional<TrendAnalysisSnapshot> findByTowerId(String towerId);
}
