
package com.networkmonitor.report.repository;

import com.networkmonitor.report.entity.IncidentReport;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReportRepository
        extends JpaRepository<IncidentReport, Long> {

    List<IncidentReport> findByIncidentIdOrderByGeneratedAtDesc(
            Long incidentId);


    boolean existsByIncidentId(Long incidentId);
}
