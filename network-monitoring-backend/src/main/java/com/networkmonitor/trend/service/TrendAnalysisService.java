package com.networkmonitor.trend.service;

import com.networkmonitor.common.exception.ResourceNotFoundException;
import com.networkmonitor.incident.entity.Incident;
import com.networkmonitor.incident.repository.IncidentRepository;
import com.networkmonitor.metrics.entity.NetworkMetric;
import com.networkmonitor.metrics.repository.MetricRepository;
import com.networkmonitor.tower.repository.TowerRepository;
import com.networkmonitor.trend.dto.SimilarIncidentDTO;
import com.networkmonitor.trend.dto.TrendAnalysisDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class TrendAnalysisService {

    private static final int HISTORY_WINDOW_HOURS = 6;
    private static final int OUTCOME_HORIZON_MINUTES = 60;
    private static final int INCIDENT_LOOKBACK_DAYS = 30;
    private static final int MAX_SIMILAR_INCIDENTS = 3;
    private static final double SIMILARITY_SCALE_PERCENT = 50.0;

    private final MetricRepository metricRepository;
    private final IncidentRepository incidentRepository;
    private final TowerRepository towerRepository;
    private final TrendFeatureCalculator featureCalculator =
            new TrendFeatureCalculator();

    @Transactional(readOnly = true)
    public TrendAnalysisDTO analyze(String towerId) {
        if (!towerRepository.existsByTowerId(towerId)) {
            throw new ResourceNotFoundException("Tower not found: " + towerId);
        }

        NetworkMetric latestMetric = metricRepository
                .findTopByTowerIdOrderByRecordedAtDesc(towerId)
                .orElse(null);

        if (latestMetric == null || latestMetric.getRecordedAt() == null) {
            return emptyAnalysis(towerId);
        }

        LocalDateTime asOf = latestMetric.getRecordedAt();
        List<NetworkMetric> currentHistory = metricRepository
                .findByTowerIdAndRecordedAtBetweenOrderByRecordedAtAsc(
                        towerId,
                        asOf.minusHours(HISTORY_WINDOW_HOURS),
                        asOf);

        TrendFeatureSnapshot currentSnapshot =
                featureCalculator.calculate(currentHistory, asOf);

        List<SimilarIncidentDTO> similarIncidents =
                currentSnapshot.enoughHistoryForMatching()
                        ? findSimilarIncidents(currentSnapshot, asOf)
                        : List.of();

        String note = currentSnapshot.enoughHistoryForMatching()
                ? "Historical matches are incidents opened within 60 minutes after their trend snapshots. "
                    + "Incidents are proxy outcomes, not confirmed outages. Similarity is a heuristic, not an outage probability."
                : "Trend matching needs at least four readings spanning half of both the 1-hour and 6-hour windows.";

        return new TrendAnalysisDTO(
                towerId,
                asOf,
                currentSnapshot.trendStatus(),
                currentHistory.size(),
                HISTORY_WINDOW_HOURS,
                OUTCOME_HORIZON_MINUTES,
                currentSnapshot.enoughHistoryForMatching(),
                currentSnapshot.metricTrends(),
                similarIncidents,
                note
        );
    }

    private List<SimilarIncidentDTO> findSimilarIncidents(
            TrendFeatureSnapshot currentSnapshot,
            LocalDateTime asOf) {

        LocalDateTime latestMatureIncident =
                asOf.minusMinutes(OUTCOME_HORIZON_MINUTES);
        List<Incident> incidents =
                incidentRepository.findTop20ByOpenedAtBetweenOrderByOpenedAtDesc(
                        asOf.minusDays(INCIDENT_LOOKBACK_DAYS),
                        latestMatureIncident);

        return incidents.stream()
                .map(incident -> toMatch(incident, currentSnapshot))
                .flatMap(java.util.Optional::stream)
                .sorted(Comparator.comparingDouble(
                        SimilarIncidentDTO::similarityPercent).reversed())
                .limit(MAX_SIMILAR_INCIDENTS)
                .toList();
    }

    private java.util.Optional<SimilarIncidentDTO> toMatch(
            Incident incident,
            TrendFeatureSnapshot currentSnapshot) {

        LocalDateTime caseAsOf =
                incident.getOpenedAt().minusMinutes(OUTCOME_HORIZON_MINUTES);
        List<NetworkMetric> caseHistory = metricRepository
                .findByTowerIdAndRecordedAtBetweenOrderByRecordedAtAsc(
                        incident.getTowerId(),
                        caseAsOf.minusHours(HISTORY_WINDOW_HOURS),
                        caseAsOf);

        TrendFeatureSnapshot caseSnapshot =
                featureCalculator.calculate(caseHistory, caseAsOf);

        if (!caseSnapshot.enoughHistoryForMatching()) {
            return java.util.Optional.empty();
        }

        double similarityPercent = calculateSimilarity(
                currentSnapshot.features(),
                caseSnapshot.features());

        return java.util.Optional.of(new SimilarIncidentDTO(
                incident.getIncidentNumber(),
                incident.getTowerId(),
                incident.getTowerName(),
                incident.getPriority(),
                incident.getStatus(),
                incident.getOpenedAt(),
                similarityPercent,
                OUTCOME_HORIZON_MINUTES
        ));
    }

    private double calculateSimilarity(
            Map<String, Double> currentFeatures,
            Map<String, Double> historicalFeatures) {

        double meanAbsoluteDifference = currentFeatures.entrySet().stream()
                .mapToDouble(entry -> Math.abs(
                        entry.getValue() - historicalFeatures.get(entry.getKey())))
                .average()
                .orElse(200.0);

        return Math.round(
                100.0 * Math.exp(
                        -meanAbsoluteDifference / SIMILARITY_SCALE_PERCENT)
                        * 10.0) / 10.0;
    }

    private TrendAnalysisDTO emptyAnalysis(String towerId) {
        return new TrendAnalysisDTO(
                towerId,
                null,
                "INSUFFICIENT_HISTORY",
                0,
                HISTORY_WINDOW_HOURS,
                OUTCOME_HORIZON_MINUTES,
                false,
                List.of(),
                List.of(),
                "Trend matching needs at least four readings spanning half of both the 1-hour and 6-hour windows."
        );
    }
}
