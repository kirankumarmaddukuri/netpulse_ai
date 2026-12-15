
package com.networkmonitor.report.service;

import com.networkmonitor.common.exception.ResourceNotFoundException;
import com.networkmonitor.incident.entity.Incident;
import com.networkmonitor.incident.repository.IncidentRepository;
import com.networkmonitor.report.dto.ReportDTO;
import com.networkmonitor.report.entity.IncidentReport;
import com.networkmonitor.report.repository.ReportRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final ReportRepository reportRepository;
    private final IncidentRepository incidentRepository;

    @Transactional
    public ReportDTO saveReport(
            Long incidentId,
            String generatedReport,
            String modelName) {

        Incident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Incident not found: " + incidentId));

        IncidentReport report = IncidentReport.builder()
                .incident(incident)
                .generatedReport(generatedReport)
                .modelName(modelName)
                .generatedAt(LocalDateTime.now())
                .build();

        IncidentReport saved = reportRepository.save(report);

        return mapToDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<ReportDTO> getReportsByIncidentId(Long incidentId) {

        if (!incidentRepository.existsById(incidentId)) {
            throw new ResourceNotFoundException(
                    "Incident not found: " + incidentId);
        }

        return reportRepository
                .findByIncidentIdOrderByGeneratedAtDesc(incidentId)
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    private ReportDTO mapToDTO(IncidentReport report) {

        return new ReportDTO(
                report.getId(),
                report.getIncident().getId(),
                report.getIncident().getIncidentNumber(),
                report.getGeneratedReport(),
                report.getModelName(),
                report.getGeneratedAt()
        );
    }

    public List<ReportDTO> getAllReports() {
    return reportRepository.findAll()
            .stream()
            .map(this::mapToDTO)
            .toList();
}
}
