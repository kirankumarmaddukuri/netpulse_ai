
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  Stack,
  Typography,
} from "@mui/material";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CellTowerIcon from "@mui/icons-material/CellTower";
import SpeedIcon from "@mui/icons-material/Speed";
import NetworkCheckIcon from "@mui/icons-material/NetworkCheck";
import MemoryIcon from "@mui/icons-material/Memory";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

import {
  getTowerById,
  getMetricsByTower,
  getPredictionHistoryByTower,
  getTowerTrendAnalysis,
} from "../services/api";

const COLORS = {
  card: "#111B2E",
  border: "#233047",
  primary: "#F1F5F9",
  secondary: "#94A3B8",
  accent: "#38BDF8",
  success: "#22C55E",
  warning: "#F59E0B",
  danger: "#EF4444",
};

// Reusable metric card
function MetricCard({ title, value, unit, icon }) {
  return (
    <Card
      sx={{
        bgcolor: COLORS.card,
        border: `1px solid ${COLORS.border}`,
        borderRadius: 2,
        color: COLORS.primary,
        height: "100%",
      }}
    >
      <CardContent>
        <Stack direction="row" justifyContent="space-between">
          <Box>
            <Typography color={COLORS.secondary} variant="body2">
              {title}
            </Typography>

            <Typography variant="h4" fontWeight={700} mt={1}>
              {value ?? "N/A"}
              {value != null && unit}
            </Typography>
          </Box>

          <Box sx={{ color: COLORS.accent }}>
            {icon}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

// Risk-level indicator
function RiskIndicator({ riskLevel }) {
  const riskConfig = {
    LOW: {
      color: "#22C55E",
      background: "rgba(34, 197, 94, 0.12)",
      label: "LOW RISK",
    },
    MEDIUM: {
      color: "#F59E0B",
      background: "rgba(245, 158, 11, 0.12)",
      label: "MEDIUM RISK",
    },
    HIGH: {
      color: "#F97316",
      background: "rgba(249, 115, 22, 0.12)",
      label: "HIGH RISK",
    },
    CRITICAL: {
      color: "#EF4444",
      background: "rgba(239, 68, 68, 0.12)",
      label: "CRITICAL RISK",
    },
  };

  const config = riskConfig[riskLevel?.toUpperCase()] || {
    color: "#94A3B8",
    background: "rgba(148, 163, 184, 0.12)",
    label: "UNKNOWN",
  };

  return (
    <Chip
      label={config.label}
      sx={{
        color: config.color,
        backgroundColor: config.background,
        fontWeight: 700,
        border: `1px solid ${config.color}`,
        letterSpacing: 0.5,
      }}
    />
  );
}

// Reusable full-width historical performance chart
function PerformanceChart({ title, data, dataKey, color, unit }) {
  return (
    <Card
      sx={{
        width: "100%",
        bgcolor: COLORS.card,
        border: `1px solid ${COLORS.border}`,
        borderRadius: 2,
        color: COLORS.primary,
      }}
    >
      <CardContent sx={{ p: 3, "&:last-child": { pb: 3 } }}>
        <Typography fontWeight={600} mb={2}>
          {title}
        </Typography>

        <Box
          sx={{
            width: "100%",
            height: { xs: 280, md: 340 },
            minWidth: 0,
          }}
        >
          {data.length === 0 ? (
            <Box
              sx={{
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Typography color={COLORS.secondary}>
                No historical data available.
              </Typography>
            </Box>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={data}
                margin={{
                  top: 10,
                  right: 25,
                  left: 10,
                  bottom: 10,
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={COLORS.border}
                />

                <XAxis
                  dataKey="time"
                  stroke={COLORS.secondary}
                  tick={{ fontSize: 11 }}
                  minTickGap={30}
                />

                <YAxis
                  stroke={COLORS.secondary}
                  tick={{ fontSize: 11 }}
                  width={60}
                />

                <Tooltip
                  contentStyle={{
                    background: COLORS.card,
                    border: `1px solid ${COLORS.border}`,
                    color: COLORS.primary,
                    borderRadius: 8,
                  }}
                  formatter={(value) => [
                    `${Number(value).toFixed(2)} ${unit}`,
                    title,
                  ]}
                />

                <Line
                  type="monotone"
                  dataKey={dataKey}
                  stroke={color}
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 5 }}
                  connectNulls={false}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}

function TowerDetails() {
  const { towerId } = useParams();
  const navigate = useNavigate();

  // State management
  const [tower, setTower] = useState(null);
  const [metrics, setMetrics] = useState([]);
  const [predictionHistory, setPredictionHistory] = useState([]);
  const [trendAnalysis, setTrendAnalysis] = useState(null);
  const [trendError, setTrendError] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Selected historical time range
  const [timeRange, setTimeRange] = useState("ALL");

  // Fetch tower details, metrics and prediction history
  useEffect(() => {
    let isMounted = true;

    const fetchTowerDetails = async () => {
      try {
        const [towerData, metricData, predictionData] = await Promise.all([
          getTowerById(towerId),
          getMetricsByTower(towerId),
          getPredictionHistoryByTower(towerId),
        ]);

       if (isMounted) {

 const latestMetric =
   metricData.length > 0
     ? metricData[metricData.length - 1]
     : null;

 const latestPrediction =
   predictionData.length > 0
     ? predictionData[0]
     : null;

 setTower({
   ...towerData,

   latency: latestMetric?.latency,
   packetLoss: latestMetric?.packetLoss,
   cpuUsage: latestMetric?.cpuUsage,
   jitter: latestMetric?.jitter,
   throughput: latestMetric?.throughput,
   memoryUsage: latestMetric?.memoryUsage,
   temperature: latestMetric?.temperature,

   outageProbability: latestPrediction?.outageProbability,
   riskLevel: latestPrediction?.riskLevel,
 });

 setMetrics(metricData);
 setPredictionHistory(predictionData);
 setError("");
}
      } catch (err) {
        console.error("Failed to fetch tower details:", err);

        if (isMounted) {
          setError("Unable to load tower details.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchTowerDetails();

    // Refresh data every 5 seconds
    const interval = setInterval(fetchTowerDetails, 5000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [towerId]);

  useEffect(() => {
    let isMounted = true;

    const fetchTrendAnalysis = async () => {
      try {
        const analysis = await getTowerTrendAnalysis(towerId);
        if (isMounted) {
          setTrendAnalysis(analysis);
          setTrendError("");
        }
      } catch (err) {
        console.error("Failed to fetch tower trend analysis:", err);
        if (isMounted) {
          setTrendError("Unable to load trend analysis.");
        }
      }
    };

    fetchTrendAnalysis();
    const interval = setInterval(fetchTrendAnalysis, 60000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [towerId]);

  // Prepare historical metric chart data
  const chartData = metrics.map((metric) => ({
    recordedAt: metric.recordedAt,
    time: metric.recordedAt
      ? new Date(metric.recordedAt).toLocaleTimeString()
      : "",
    latency: metric.latency,
    packetLoss: metric.packetLoss,
    cpuUsage: metric.cpuUsage,
  }));
  const recentMetricSamples = [...metrics]
    .filter((metric) => metric.recordedAt)
    .sort(
      (left, right) =>
        new Date(left.recordedAt) - new Date(right.recordedAt),
    )
    .slice(-18);

  // Prepare historical prediction chart data
   const predictionChartData = predictionHistory.map((prediction) => ({
 recordedAt: prediction.predictedAt,
 time: prediction.predictedAt
 ? new Date(prediction.predictedAt).toLocaleTimeString()
 : "",
 outageProbability:
 prediction.outageProbability != null
 ? prediction.outageProbability * 100
 : null,
}));

  // Filter historical records by selected time range
  const getFilteredData = (data) => {
    if (timeRange === "ALL") {
      return data;
    }

    const rangeInHours = {
      "1H": 1,
      "6H": 6,
      "24H": 24,
      "7D": 168,
    };

    const selectedHours = rangeInHours[timeRange];

    if (!selectedHours) {
      return data;
    }

    const cutoffTime = Date.now() - selectedHours * 60 * 60 * 1000;

    return data.filter((record) => {
      const recordTime = new Date(record.recordedAt).getTime();

      return (
        Number.isFinite(recordTime) &&
        recordTime >= cutoffTime
      );
    });
  };

  // Filtered chart datasets
  const filteredChartData = getFilteredData(chartData);
  const filteredPredictionData = getFilteredData(predictionChartData);
  const engineAnalysis = trendAnalysis?.engineAnalysis;
  const engineTrendStatus =
    engineAnalysis?.trendStatus || trendAnalysis?.trendStatus;
  const trendStatusColor = {
    WORSENING: COLORS.danger,
    DEGRADING: COLORS.danger,
    RECOVERING: COLORS.success,
    IMPROVING: COLORS.success,
    STABLE: COLORS.accent,
    INSUFFICIENT_HISTORY: COLORS.warning,
  }[engineTrendStatus] || COLORS.secondary;

  const formatTrendChange = (value) =>
    value == null ? "Not enough data" : `${value > 0 ? "+" : ""}${value.toFixed(1)}%`;

  // Loading state
  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          p: 8,
        }}
      >
        <CircularProgress sx={{ color: COLORS.accent }} />
      </Box>
    );
  }

  // Error state
  if (error || !tower) {
    return (
      <Box>
        <Alert severity="error">
          {error || "Tower not found."}
        </Alert>

        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate("/towers")}
          sx={{ mt: 2 }}
        >
          Back to Towers
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ color: COLORS.primary, width: "100%", minWidth: 0 }}>

      {/* Header */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
        mb={3}
      >
        <Box>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate("/towers")}
            sx={{ color: COLORS.secondary, mb: 1 }}
          >
            Back to Towers
          </Button>

          <Typography variant="h5" fontWeight={700}>
            {tower.towerName}
          </Typography>

          <Typography color={COLORS.secondary} mt={0.5}>
            {tower.towerId} · {tower.area}, {tower.city}
          </Typography>
        </Box>

        <Stack
          direction="row"
          spacing={1}
          flexWrap="wrap"
          useFlexGap
        >
          <Chip
            icon={<CellTowerIcon />}
            label={tower.active ? "ACTIVE" : "INACTIVE"}
            color={tower.active ? "success" : "default"}
          />

          <RiskIndicator riskLevel={tower.riskLevel} />
        </Stack>
      </Stack>

      {/* Latest Metrics */}
      <Typography variant="h6" fontWeight={600} mb={2}>
        Latest Network Metrics
      </Typography>

      <Grid container spacing={2} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Latency"
            value={tower.latency?.toFixed(1)}
            unit=" ms"
            icon={<SpeedIcon fontSize="large" />}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Packet Loss"
            value={tower.packetLoss?.toFixed(2)}
            unit="%"
            icon={<NetworkCheckIcon fontSize="large" />}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="CPU Usage"
            value={tower.cpuUsage?.toFixed(1)}
            unit="%"
            icon={<MemoryIcon fontSize="large" />}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Outage Probability"
            value={
              tower.outageProbability != null
                ? (tower.outageProbability * 100).toFixed(1)
                : null
            }
            unit="%"
            icon={<WarningAmberIcon fontSize="large" />}
          />
        </Grid>
      </Grid>

      {/* Additional Metrics */}
      <Typography variant="h6" fontWeight={600} mb={2}>
        Additional Information
      </Typography>

      <Card
        sx={{
          bgcolor: COLORS.card,
          border: `1px solid ${COLORS.border}`,
          color: COLORS.primary,
          mb: 4,
        }}
      >
        <CardContent>
          <Grid container spacing={3}>
            <Grid item xs={6} md={3}>
              <Typography color={COLORS.secondary} variant="body2">
                Jitter
              </Typography>
              <Typography variant="h6">
                {tower.jitter?.toFixed(2) ?? "N/A"} ms
              </Typography>
            </Grid>

            <Grid item xs={6} md={3}>
              <Typography color={COLORS.secondary} variant="body2">
                Throughput
              </Typography>
              <Typography variant="h6">
                {tower.throughput?.toFixed(2) ?? "N/A"}
              </Typography>
            </Grid>

            <Grid item xs={6} md={3}>
              <Typography color={COLORS.secondary} variant="body2">
                Memory Usage
              </Typography>
              <Typography variant="h6">
                {tower.memoryUsage?.toFixed(1) ?? "N/A"}%
              </Typography>
            </Grid>

            <Grid item xs={6} md={3}>
              <Typography color={COLORS.secondary} variant="body2">
                Temperature
              </Typography>
              <Typography variant="h6">
                {tower.temperature?.toFixed(1) ?? "N/A"} °C
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card
        sx={{
          bgcolor: COLORS.card,
          border: `1px solid ${COLORS.border}`,
          color: COLORS.primary,
          mb: 4,
        }}
      >
        <CardContent>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={1}
            mb={1}
          >
            <Typography variant="h6" fontWeight={600}>
              Trend & Historical Incident Analysis
            </Typography>
            {trendAnalysis && (
              <Chip
                label={engineTrendStatus.replaceAll("_", " ")}
                sx={{
                  color: trendStatusColor,
                  borderColor: trendStatusColor,
                  bgcolor: `${trendStatusColor}18`,
                  border: "1px solid",
                  fontWeight: 700,
                }}
              />
            )}
          </Stack>

          <Typography variant="body2" sx={{ color: COLORS.secondary, mb: 2 }}>
            Analyzes 15-minute and 1-hour trends, estimates metric values 15
            minutes ahead, and checks for unusual readings. These signals do
            not change the Random Forest probability.
          </Typography>

          {trendError ? (
            <Alert severity="warning">{trendError}</Alert>
          ) : !trendAnalysis ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
              <CircularProgress size={24} sx={{ color: COLORS.accent }} />
            </Box>
          ) : (
            <>
              <Typography variant="body2" sx={{ color: COLORS.secondary, mb: 2 }}>
                {trendAnalysis.sampleCount} metric samples in the latest 6 hours
                {trendAnalysis.asOf
                  ? ` · evaluated at ${new Date(trendAnalysis.asOf).toLocaleString()}`
                  : ""}
              </Typography>

              {engineAnalysis?.anomaly?.confirmed === true && (
                <Alert severity="warning" sx={{ mb: 2 }}>
                  <strong>Persistent unusual telemetry confirmed.</strong>{" "}
                  {engineAnalysis.anomaly.explanation}
                  {engineAnalysis.anomaly.affectedMetrics.length > 0
                    ? ` Affected metrics: ${engineAnalysis.anomaly.affectedMetrics.join(", ")}.`
                    : ""}
                  {engineAnalysis.anomaly.score != null
                    ? ` Anomaly score: ${engineAnalysis.anomaly.score.toFixed(4)} (not a probability).`
                    : ""}
                </Alert>
              )}
              {engineAnalysis?.anomaly?.detected === true &&
                engineAnalysis?.anomaly?.confirmed !== true && (
                  <Alert severity="info" sx={{ mb: 2 }}>
                    One unusual reading was detected. An anomaly alert is
                    created only when at least two of the last three readings
                    are flagged.
                    {engineAnalysis.anomaly.score != null
                      ? ` Anomaly score: ${engineAnalysis.anomaly.score.toFixed(4)} (not a probability).`
                      : ""}
                  </Alert>
                )}
              {engineAnalysis?.anomaly?.detected === false &&
                engineAnalysis?.anomaly?.confirmed !== true && (
                  <Alert severity="success" sx={{ mb: 2 }}>
                    No unusual latest reading detected by Isolation Forest.
                    Anomaly scores are indicators, not outage probabilities.
                  </Alert>
                )}
              {(engineAnalysis?.anomaly?.detected === null ||
                engineAnalysis?.anomaly?.detected === undefined) && (
                <Alert severity="info" sx={{ mb: 2 }}>
                  {engineAnalysis?.anomaly?.explanation ||
                    "More readings are needed to establish an anomaly baseline."}
                </Alert>
              )}

              {engineAnalysis?.metrics?.length > 0 && (
                <Grid container spacing={1.5} mb={2}>
                  {engineAnalysis.metrics.map((metric) => {
                    const metricKey = {
                      Latency: "latency",
                      Jitter: "jitter",
                      "Packet loss": "packetLoss",
                      Throughput: "throughput",
                      "CPU usage": "cpuUsage",
                      "Memory usage": "memoryUsage",
                      Temperature: "temperature",
                    }[metric.metric];
                    const metricColor = (direction) =>
                      direction === "DEGRADING"
                        ? COLORS.danger
                        : direction === "IMPROVING"
                          ? COLORS.success
                          : COLORS.secondary;
                    const recentSamples = recentMetricSamples
                      .filter(
                        (sample) =>
                          Number.isFinite(Number(sample[metricKey])),
                      )
                    const forecastChartData = recentSamples.map((sample) => ({
                      time: new Date(sample.recordedAt).toLocaleTimeString(),
                      actual: sample[metricKey],
                      forecast: null,
                    }));
                    if (metric.forecastValue != null && recentSamples.length > 0) {
                      const latestValue =
                        recentSamples[recentSamples.length - 1][metricKey];
                      forecastChartData.push(
                        {
                          time: new Date(
                            recentSamples[recentSamples.length - 1].recordedAt,
                          ).toLocaleTimeString(),
                          actual: null,
                          forecast: latestValue,
                        },
                        {
                          time: "+15m",
                          actual: null,
                          forecast: metric.forecastValue,
                        },
                      );
                    }

                    return (
                      <Grid item xs={12} sm={6} md={4} key={metric.metric}>
                        <Box
                          sx={{
                            p: 1.5,
                            border: `1px solid ${COLORS.border}`,
                            borderRadius: 1.5,
                            height: "100%",
                          }}
                        >
                          <Typography fontWeight={600} sx={{ color: COLORS.primary }}>
                            {metric.metric}
                          </Typography>
                          <Typography variant="body2" sx={{ color: COLORS.secondary, mt: 0.5 }}>
                            15 minutes: {formatTrendChange(metric.shortWindowChangePercent)}
                          </Typography>
                          <Typography variant="body2" sx={{ color: COLORS.secondary }}>
                            1 hour: {formatTrendChange(metric.contextWindowChangePercent)}
                          </Typography>
                          <Stack direction="row" spacing={1} mt={0.75} flexWrap="wrap" useFlexGap>
                            <Chip
                              size="small"
                              label={`15m ${metric.shortWindowDirection.replaceAll("_", " ")}`}
                              sx={{
                                color: metricColor(metric.shortWindowDirection),
                                bgcolor: "rgba(148, 163, 184, 0.10)",
                              }}
                            />
                            <Chip
                              size="small"
                              label={`1h ${metric.contextWindowDirection.replaceAll("_", " ")}`}
                              sx={{
                                color: metricColor(metric.contextWindowDirection),
                                bgcolor: "rgba(148, 163, 184, 0.10)",
                              }}
                            />
                          </Stack>
                          <Typography variant="body2" sx={{ color: COLORS.secondary, mt: 1 }}>
                            15-minute estimate:{" "}
                            {metric.forecastValue == null
                              ? "Not enough data"
                              : `${metric.forecastValue.toFixed(2)} ${metric.unit}`}
                          </Typography>
                          {forecastChartData.length > 0 && (
                            <Box sx={{ width: "100%", height: 100, mt: 1 }}>
                              <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={forecastChartData}>
                                  <Tooltip
                                    contentStyle={{
                                      background: COLORS.card,
                                      border: `1px solid ${COLORS.border}`,
                                      color: COLORS.primary,
                                    }}
                                  />
                                  <Line
                                    type="monotone"
                                    dataKey="actual"
                                    stroke={COLORS.accent}
                                    strokeWidth={2}
                                    dot={false}
                                    connectNulls
                                  />
                                  <Line
                                    type="monotone"
                                    dataKey="forecast"
                                    stroke={COLORS.warning}
                                    strokeWidth={2}
                                    strokeDasharray="5 4"
                                    dot={{ r: 2 }}
                                    connectNulls
                                  />
                                </LineChart>
                              </ResponsiveContainer>
                            </Box>
                          )}
                        </Box>
                      </Grid>
                    );
                  })}
                </Grid>
              )}

              <Divider sx={{ borderColor: COLORS.border, my: 2 }} />

              <Typography fontWeight={600} sx={{ color: COLORS.primary, mb: 0.5 }}>
                Similar historical incidents
              </Typography>
              <Typography variant="body2" sx={{ color: COLORS.secondary, mb: 2 }}>
                These are system-generated incidents from the last 30 days, not
                independently confirmed outages. Historical matches opened
                within 60 minutes after their trend snapshots; similarity is
                not an outage probability.
              </Typography>

              {trendAnalysis.similarIncidents.length === 0 ? (
                <Typography variant="body2" sx={{ color: COLORS.secondary }}>
                  {trendAnalysis.enoughHistoryForMatching
                    ? "No comparable historical incident patterns were found in the last 30 days."
                    : trendAnalysis.note}
                </Typography>
              ) : (
                <Stack spacing={1}>
                  {trendAnalysis.similarIncidents.map((incident) => (
                    <Box
                      key={incident.incidentNumber}
                      sx={{
                        p: 1.5,
                        border: `1px solid ${COLORS.border}`,
                        borderRadius: 1.5,
                      }}
                    >
                      <Stack
                        direction={{ xs: "column", sm: "row" }}
                        justifyContent="space-between"
                        alignItems={{ xs: "flex-start", sm: "center" }}
                        spacing={1}
                      >
                        <Box>
                          <Typography fontWeight={600} sx={{ color: COLORS.accent }}>
                            {incident.incidentNumber} · {incident.towerName}
                          </Typography>
                          <Typography variant="body2" sx={{ color: COLORS.secondary }}>
                            {incident.towerId} · {incident.priority} · {incident.status}
                            {" · "}{new Date(incident.openedAt).toLocaleString()}
                          </Typography>
                        </Box>
                        <Chip
                          size="small"
                          label={`${incident.similarityPercent.toFixed(1)}% pattern similarity`}
                          sx={{
                            color: COLORS.accent,
                            bgcolor: "rgba(56, 189, 248, 0.12)",
                          }}
                        />
                      </Stack>
                    </Box>
                  ))}
                </Stack>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Historical Performance Heading and Time Filters */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
        mb={2}
      >
        <Typography variant="h6" fontWeight={600}>
          Historical Network Performance
        </Typography>

        <Stack
          direction="row"
          spacing={1}
          flexWrap="wrap"
          useFlexGap
        >
          {[
            { label: "1 Hour", value: "1H" },
            { label: "6 Hours", value: "6H" },
            { label: "24 Hours", value: "24H" },
            { label: "7 Days", value: "7D" },
            { label: "All Time", value: "ALL" },
          ].map((range) => (
            <Button
              key={range.value}
              size="small"
              variant={
                timeRange === range.value
                  ? "contained"
                  : "outlined"
              }
              onClick={() => setTimeRange(range.value)}
              sx={{
                textTransform: "none",
                borderColor: COLORS.border,
                color:
                  timeRange === range.value
                    ? "#080D18"
                    : COLORS.secondary,
                bgcolor:
                  timeRange === range.value
                    ? COLORS.accent
                    : "transparent",
                "&:hover": {
                  bgcolor:
                    timeRange === range.value
                      ? "#0EA5E9"
                      : "rgba(56, 189, 248, 0.08)",
                },
              }}
            >
              {range.label}
            </Button>
          ))}
        </Stack>
      </Stack>

      {/* Full-width Historical Charts */}
      <Stack
        spacing={3}
        sx={{
          width: "100%",
          minWidth: 0,
        }}
      >
        <PerformanceChart
          title="Latency"
          data={filteredChartData}
          dataKey="latency"
          color="#38BDF8"
          unit="ms"
        />

        <PerformanceChart
          title="Packet Loss"
          data={filteredChartData}
          dataKey="packetLoss"
          color="#F59E0B"
          unit="%"
        />

        <PerformanceChart
          title="CPU Usage"
          data={filteredChartData}
          dataKey="cpuUsage"
          color="#22C55E"
          unit="%"
        />

        <PerformanceChart
          title="Outage Probability"
          data={filteredPredictionData}
          dataKey="outageProbability"
          color="#EF4444"
          unit="%"
        />
      </Stack>

      {/* Record Count */}
      <Typography color={COLORS.secondary} mt={3} mb={2}>
        Showing {filteredChartData.length} metric records and{" "}
        {filteredPredictionData.length} prediction records
        {" "}for the selected time range.
      </Typography>

    </Box>
  );
}

export default TowerDetails;
