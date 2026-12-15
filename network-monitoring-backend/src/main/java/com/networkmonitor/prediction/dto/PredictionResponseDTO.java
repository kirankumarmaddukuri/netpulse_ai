package com.networkmonitor.prediction.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PredictionResponseDTO {

    @JsonProperty("tower_id")
    private String towerId;

    @JsonProperty("outage_prediction")
    private int outagePrediction;

    @JsonProperty("outage_probability")
    private double outageProbability;

    @JsonProperty("risk_level")
    private String riskLevel;

    @JsonProperty("model_version")
    private String modelVersion;
}
