
package com.networkmonitor.report.dto;

import java.time.LocalDateTime;

public record ReportDTO(
        Long id,
        Long incidentId,
        String incidentNumber,
        String generatedReport,
        String modelName,
        LocalDateTime generatedAt
) {
}
