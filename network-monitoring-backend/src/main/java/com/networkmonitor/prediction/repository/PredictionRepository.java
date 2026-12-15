
package com.networkmonitor.prediction.repository;

import com.networkmonitor.prediction.entity.OutagePrediction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.repository.query.Param;
import java.util.Optional;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
@Repository
public interface PredictionRepository
        extends JpaRepository<OutagePrediction, Long> {

    Optional<OutagePrediction> findByNetworkMetricId(Long networkMetricId);

    @Query("""
    SELECT p FROM OutagePrediction p
    JOIN FETCH p.networkMetric
    """)
    List<OutagePrediction> findAllWithNetworkMetric();
    @Query("""
SELECT p FROM OutagePrediction p
JOIN FETCH p.networkMetric nm
WHERE nm.towerId = :towerId
ORDER BY p.predictedAt DESC
""")
List<OutagePrediction> findPredictionHistoryByTowerId(
        @Param("towerId") String towerId);


    default Optional<OutagePrediction> findLatestPredictionByTowerId(
            String towerId) {

        return findPredictionHistoryByTowerId(towerId)
                .stream()
                .findFirst();
    }
}
