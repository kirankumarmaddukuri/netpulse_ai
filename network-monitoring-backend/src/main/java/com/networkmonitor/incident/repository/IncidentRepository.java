package com.networkmonitor.incident.repository;

import com.networkmonitor.incident.entity.Incident;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.time.LocalDateTime;

@Repository
public interface IncidentRepository
        extends JpaRepository<Incident, Long> {

    // Find an incident using its unique incident number
    Optional<Incident> findByIncidentNumber(String incidentNumber);

    // Retrieve incidents for a particular tower
    List<Incident> findByTowerId(String towerId);

    // Retrieve incidents by status
    List<Incident> findByStatus(String status);

    // Find an active incident for a particular tower
    Optional<Incident> findFirstByTowerIdAndStatus(
            String towerId,
            String status);
    Optional<Incident> findFirstByTowerIdAndStatusIn(
            String towerId,
            List<String> statuses
    );

    List<Incident> findTop20ByOpenedAtBetweenOrderByOpenedAtDesc(
            LocalDateTime start,
            LocalDateTime end);
}