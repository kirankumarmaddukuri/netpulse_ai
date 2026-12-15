
package com.networkmonitor.prediction.client;

import com.networkmonitor.prediction.dto.PredictionRequestDTO;
import com.networkmonitor.prediction.dto.PredictionResponseDTO;

import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import tools.jackson.databind.json.JsonMapper;

import java.net.http.HttpClient;
import java.nio.charset.StandardCharsets;
import java.util.Map;

@Component
public class MLServiceClient {

    private final RestClient restClient;
    private final JsonMapper jsonMapper;

    public MLServiceClient() {

        HttpClient httpClient = HttpClient.newBuilder()
                .version(HttpClient.Version.HTTP_1_1)
                .build();

        JdkClientHttpRequestFactory requestFactory =
                new JdkClientHttpRequestFactory(httpClient);

        this.restClient = RestClient.builder()
                .baseUrl("http://127.0.0.1:8000")
                .requestFactory(requestFactory)
                .build();

        this.jsonMapper = JsonMapper.builder().build();
    }

    public PredictionResponseDTO predictOutage(
            PredictionRequestDTO request) {

        try {
            String jsonBody = jsonMapper.writeValueAsString(
                    Map.of(
                            "tower_id", request.getTowerId(),
                            "latency", request.getLatency(),
                            "jitter", request.getJitter(),
                            "packet_loss", request.getPacketLoss(),
                            "throughput", request.getThroughput(),
                            "cpu_usage", request.getCpuUsage(),
                            "memory_usage", request.getMemoryUsage(),
                            "temperature", request.getTemperature(),
                            "alarm_count", request.getAlarmCount()
                    )
            );

            System.out.println("JSON sent to ML service: " + jsonBody);

            return restClient.post()
                    .uri("/api/v1/predictions/")
                    .contentType(MediaType.APPLICATION_JSON)
                    .accept(MediaType.APPLICATION_JSON)
                    .body(jsonBody.getBytes(StandardCharsets.UTF_8))
                    .retrieve()
                    .body(PredictionResponseDTO.class);

        } catch (Exception exception) {
            throw new RuntimeException(
                    "Failed to communicate with ML service",
                    exception
            );
        }
    }
}
