package com.networkmonitor.trend.client;

import com.networkmonitor.trend.dto.TrendEngineAnalysisDTO;
import com.networkmonitor.trend.dto.TrendEngineRequestDTO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.http.client.SimpleClientHttpRequestFactory;

import java.time.Duration;
import java.util.Objects;

@Component
public class TrendAnalysisClient {

    private final RestClient restClient;

    public TrendAnalysisClient(
            RestClient.Builder builder,
            @Value("${trend-analysis.service.base-url:http://localhost:8001}")
            String baseUrl) {
        SimpleClientHttpRequestFactory requestFactory =
                new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(Duration.ofSeconds(2));
        requestFactory.setReadTimeout(Duration.ofSeconds(5));
        this.restClient = builder.clone()
                .baseUrl(baseUrl)
                .requestFactory(requestFactory)
                .build();
    }

    public TrendEngineAnalysisDTO analyze(TrendEngineRequestDTO request) {
        TrendEngineAnalysisDTO response = restClient.post()
                .uri("/api/v1/trend-analysis/analyze")
                .body(request)
                .retrieve()
                .body(TrendEngineAnalysisDTO.class);
        return Objects.requireNonNull(
                response,
                "Trend analysis service returned an empty response");
    }
}
