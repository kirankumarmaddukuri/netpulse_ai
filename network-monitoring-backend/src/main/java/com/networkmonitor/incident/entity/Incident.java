package com.networkmonitor.incident.entity;

import com.networkmonitor.alert.entity.Alert;

import jakarta.persistence.*;
import lombok.*;

import com.networkmonitor.report.entity.IncidentReport;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import com.networkmonitor.report.entity.IncidentReport;

@Entity
@Table(name = "incidents")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Incident {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String incidentNumber;

    @Column(nullable = false)
    private String towerId;

    @Column(nullable = false)
    private String towerName;

    @Column(nullable = false, length = 20)
    private String priority;

    @Column(nullable = false, length = 20)
    private String status;

    @Column(nullable = false)
    private LocalDateTime openedAt;

    private LocalDateTime resolvedAt;

    @OneToMany(mappedBy = "incident")
    @Builder.Default
    private List<Alert> alerts = new ArrayList<>();

    @OneToMany(mappedBy = "incident")
    @Builder.Default
    private List<IncidentReport> reports = new ArrayList<>();
}