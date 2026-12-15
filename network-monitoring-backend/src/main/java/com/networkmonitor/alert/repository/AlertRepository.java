package com.networkmonitor.alert.repository;

import com.networkmonitor.alert.entity.Alert;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AlertRepository extends JpaRepository<Alert, Long> {

    // Retrieve alerts belonging to a particular tower
    List<Alert> findByNetworkMetricTowerId(String towerId);

    // Retrieve alerts by their status
    List<Alert> findByStatus(String status);

    // Retrieve alerts belonging to a particular incident
    List<Alert> findByIncidentId(Long incidentId);

//    boolean existsByNetworkMetricTowerIdAndMessageAndStatus(
//            String towerId,
//            String message,
//            String status
//    );
    Optional<Alert> findFirstByNetworkMetricTowerIdAndMessageAndStatus(
            String towerId,
            String message,
            String status
    );
    Optional<Alert> findFirstByNetworkMetricTowerIdAndMessageAndStatusIn(
            String towerId,
            String message,
            List<String> statuses
    );
}