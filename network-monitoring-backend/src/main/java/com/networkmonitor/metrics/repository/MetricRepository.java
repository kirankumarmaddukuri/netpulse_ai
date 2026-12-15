package com.networkmonitor.metrics.repository;

import com.networkmonitor.metrics.entity.NetworkMetric;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.time.LocalDateTime;

@Repository
public interface MetricRepository
        extends JpaRepository<NetworkMetric, Long> {

    // Retrieve all metrics belonging to a tower
    List<NetworkMetric> findByTowerId(String towerId);

    // Retrieve the latest metric for a particular tower
    Optional<NetworkMetric>
    findTopByTowerIdOrderByRecordedAtDesc(String towerId);

    List<NetworkMetric> findByTowerIdAndRecordedAtBetweenOrderByRecordedAtAsc(
            String towerId,
            LocalDateTime start,
            LocalDateTime end);
}