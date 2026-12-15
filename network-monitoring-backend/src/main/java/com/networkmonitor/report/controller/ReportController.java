
package com.networkmonitor.report.controller;

import com.networkmonitor.genai.dto.GeminiResponseDTO;
import com.networkmonitor.genai.service.GeminiService;
import com.networkmonitor.report.dto.ReportDTO;
import com.networkmonitor.report.service.ReportService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/reports")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class ReportController {

    private final GeminiService geminiService;
    private final ReportService reportService;

    @GetMapping
    public ResponseEntity<List<ReportDTO>> getAllReports() {
        List<ReportDTO> reports = reportService.getAllReports();
        return ResponseEntity.ok(reports);
    }

    @PostMapping("/generate/{incidentId}")
    public ResponseEntity<GeminiResponseDTO> generateReport(
            @PathVariable Long incidentId) {

        GeminiResponseDTO response =
                geminiService.generateIncidentReport(incidentId);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/incident/{incidentId}")
    public ResponseEntity<List<ReportDTO>> getReports(
            @PathVariable Long incidentId) {

        List<ReportDTO> response =
                reportService.getReportsByIncidentId(incidentId);

        return ResponseEntity.ok(response);
    }
}
