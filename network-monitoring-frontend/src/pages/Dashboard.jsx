
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Typography,
} from "@mui/material";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import {
  CellTowerRounded,
  NotificationsActiveRounded,
  ReportProblemRounded,
  CheckCircleRounded,
  SpeedRounded,
  RefreshRounded,
  ArrowForwardRounded,
} from "@mui/icons-material";

import {
  getTowers,
  getAlerts,
  getIncidents,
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

// Summary card
function StatCard({ title, value, subtitle, icon, color }) {
  return (
    <Card
      sx={{
        bgcolor: COLORS.card,
        color: COLORS.primary,
        border: `1px solid ${COLORS.border}`,
        borderRadius: 2,
        height: "100%",
      }}
    >
      <CardContent>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          <Box>
            <Typography color={COLORS.secondary} variant="body2">
              {title}
            </Typography>

            <Typography variant="h4" fontWeight={700} mt={1}>
              {value}
            </Typography>

            <Typography
              color={COLORS.secondary}
              variant="caption"
              display="block"
              mt={1}
            >
              {subtitle}
            </Typography>
          </Box>

          <Box
            sx={{
              color,
              bgcolor: `${color}18`,
              width: 45,
              height: 45,
              borderRadius: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

// Tower health classification
function getTowerHealth(tower) {
  if (!tower.active) return "INACTIVE";

  const probability = Number(tower.outageProbability ?? 0);

  if (
    tower.riskLevel === "CRITICAL" ||
    probability > 0.8 ||
    Number(tower.packetLoss ?? 0) > 5 ||
    Number(tower.latency ?? 0) > 200 ||
    Number(tower.cpuUsage ?? 0) > 90
  ) {
    return "CRITICAL";
  }

  if (
    tower.riskLevel === "HIGH" ||
    tower.riskLevel === "MEDIUM"
  ) {
    return "WARNING";
  }

  return "HEALTHY";
}

// Format date
function formatDate(date) {
  if (!date) return "N/A";
  return new Date(date).toLocaleString();
}

// Status chip color
function getStatusColor(status) {
  switch (status?.toUpperCase()) {
    case "ACTIVE":
    case "OPEN":
    case "CRITICAL":
      return "error";

    case "ACKNOWLEDGED":
    case "INVESTIGATING":
    case "HIGH":
      return "warning";

    case "RESOLVED":
      return "success";

    default:
      return "default";
  }
}

function Dashboard() {
  const navigate = useNavigate();

  const [towers, setTowers] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [incidents, setIncidents] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Fetch dashboard data
  const fetchDashboardData = async (isInitial = false) => {
    try {
      if (!isInitial) {
        setRefreshing(true);
      }

      const [towerData, alertData, incidentData] =
        await Promise.all([
          getTowers(),
          getAlerts(),
          getIncidents(),
        ]);

      setTowers(towerData);
      setAlerts(alertData);
      setIncidents(incidentData);
      setError("");
    } catch (err) {
      console.error("Failed to load dashboard:", err);
      setError("Unable to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Initial fetch and automatic refresh
  useEffect(() => {
    fetchDashboardData(true);

    const interval = setInterval(() => {
      fetchDashboardData();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Dashboard calculations
  const activeTowers = towers.filter((tower) => tower.active);

  const activeAlerts = alerts.filter(
    (alert) =>
      alert.status === "ACTIVE" ||
      alert.status === "ACKNOWLEDGED"
  );

  const openIncidents = incidents.filter(
    (incident) =>
      incident.status === "OPEN" ||
      incident.status === "INVESTIGATING"
  );

  const towerHealth = towers.reduce(
    (result, tower) => {
      const health = getTowerHealth(tower);
      result[health] += 1;
      return result;
    },
    {
      HEALTHY: 0,
      WARNING: 0,
      CRITICAL: 0,
      INACTIVE: 0,
    }
  );

  // Average latest network metrics
  const average = (key) => {
    const values = activeTowers
      .map((tower) => Number(tower[key]))
      .filter((value) => Number.isFinite(value));

    if (values.length === 0) return 0;

    return Number(
      (
        values.reduce((sum, value) => sum + value, 0) /
        values.length
      ).toFixed(2)
    );
  };

  const performanceData = [
    {
      metric: "Latency",
      value: average("latency"),
      unit: "ms",
      fill: COLORS.accent,
    },
    {
      metric: "Packet Loss",
      value: average("packetLoss"),
      unit: "%",
      fill: COLORS.warning,
    },
    {
      metric: "CPU Usage",
      value: average("cpuUsage"),
      unit: "%",
      fill: COLORS.success,
    },
  ];

  // Recent alerts
  const recentAlerts = [...alerts]
    .sort(
      (a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
    )
    .slice(0, 5);

  // Recent incidents
  const recentIncidents = [...incidents]
    .sort(
      (a, b) =>
        new Date(b.openedAt) - new Date(a.openedAt)
    )
    .slice(0, 5);

  // Summary cards
  const stats = [
    {
      title: "Total Towers",
      value: towers.length,
      subtitle: `${activeTowers.length} active towers`,
      icon: <CellTowerRounded />,
      color: COLORS.accent,
    },
    {
      title: "Active Alerts",
      value: activeAlerts.length,
      subtitle: "Require attention",
      icon: <NotificationsActiveRounded />,
      color: COLORS.warning,
    },
    {
      title: "Open Incidents",
      value: openIncidents.length,
      subtitle: "Currently being tracked",
      icon: <ReportProblemRounded />,
      color: COLORS.danger,
    },
    {
      title: "Healthy Towers",
      value: towerHealth.HEALTHY,
      subtitle: "Operating normally",
      icon: <CheckCircleRounded />,
      color: COLORS.success,
    },
  ];

  // Loading screen
  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: 400,
        }}
      >
        <CircularProgress sx={{ color: COLORS.accent }} />
      </Box>
    );
  }

  return (
    <Box sx={{ color: COLORS.primary, width: "100%" }}>

      {/* Dashboard Header */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h5" fontWeight={700}>
            Network Overview
          </Typography>

          <Typography color={COLORS.secondary} mt={0.5}>
            Real-time visibility into your network infrastructure.
          </Typography>
        </Box>

        <Box
          sx={{
            display: "flex",
            gap: 1,
            alignItems: "center",
          }}
        >
          <Chip
            label="LIVE MONITORING"
            color="success"
            variant="outlined"
            size="small"
          />

          <Button
            variant="outlined"
            size="small"
            startIcon={<RefreshRounded />}
            onClick={() => fetchDashboardData()}
            disabled={refreshing}
            sx={{
              color: COLORS.secondary,
              borderColor: COLORS.border,
              textTransform: "none",
            }}
          >
            Refresh
          </Button>
        </Box>
      </Box>

      {/* Error Message */}
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 3 }}
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => fetchDashboardData()}
            >
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {/* Summary Cards */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            xl: "repeat(4, 1fr)",
          },
          gap: 2,
          mb: 4,
        }}
      >
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </Box>

      {/* Network Performance and System Health */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            lg: "2fr 1fr",
          },
          gap: 3,
          mb: 4,
        }}
      >
        {/* Network Performance */}
        <Card
          sx={{
            bgcolor: COLORS.card,
            color: COLORS.primary,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 2,
            minWidth: 0,
          }}
        >
          <CardContent>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 1,
              }}
            >
              <Box>
                <Typography variant="h6" fontWeight={600}>
                  Network Performance
                </Typography>

                <Typography
                  color={COLORS.secondary}
                  variant="body2"
                >
                  Average latest metrics across active towers
                </Typography>
              </Box>

              <SpeedRounded sx={{ color: COLORS.accent }} />
            </Box>

            <Box sx={{ width: "100%", height: 320, mt: 2 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={performanceData}
                  margin={{
                    top: 10,
                    right: 15,
                    left: 0,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={COLORS.border}
                  />

                  <XAxis
                    dataKey="metric"
                    stroke={COLORS.secondary}
                    tick={{ fontSize: 12 }}
                  />

                  <YAxis
                    stroke={COLORS.secondary}
                    tick={{ fontSize: 11 }}
                  />

                  <Tooltip
                    contentStyle={{
                      background: COLORS.card,
                      border: `1px solid ${COLORS.border}`,
                      borderRadius: 8,
                      color: COLORS.primary,
                    }}
                    formatter={(value, name, props) => [
                      `${value} ${props.payload.unit}`,
                      props.payload.metric,
                    ]}
                  />

                  <Bar
                    dataKey="value"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={65}
                  >
                    {performanceData.map((entry) => (
                      <Cell
                        key={entry.metric}
                        fill={entry.fill}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </CardContent>
        </Card>

        {/* System Health */}
        <Card
          sx={{
            bgcolor: COLORS.card,
            color: COLORS.primary,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 2,
          }}
        >
          <CardContent>
            <Typography variant="h6" fontWeight={600}>
              System Health
            </Typography>

            <Typography
              color={COLORS.secondary}
              variant="body2"
              mb={3}
            >
              Current tower health distribution
            </Typography>

            {[
              {
                label: "Healthy",
                value: towerHealth.HEALTHY,
                color: COLORS.success,
              },
              {
                label: "Warning",
                value: towerHealth.WARNING,
                color: COLORS.warning,
              },
              {
                label: "Critical",
                value: towerHealth.CRITICAL,
                color: COLORS.danger,
              },
              {
                label: "Inactive",
                value: towerHealth.INACTIVE,
                color: COLORS.secondary,
              },
            ].map((item) => (
              <Box key={item.label} mb={3}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 1,
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      gap: 1,
                      alignItems: "center",
                    }}
                  >
                    <Box
                      sx={{
                        width: 9,
                        height: 9,
                        borderRadius: "50%",
                        bgcolor: item.color,
                      }}
                    />

                    <Typography variant="body2">
                      {item.label}
                    </Typography>
                  </Box>

                  <Typography fontWeight={700}>
                    {item.value}
                  </Typography>
                </Box>

                <Box
                  sx={{
                    width: "100%",
                    height: 7,
                    bgcolor: "#233047",
                    borderRadius: 5,
                    overflow: "hidden",
                  }}
                >
                  <Box
                    sx={{
                      width:
                        towers.length > 0
                          ? `${(item.value / towers.length) * 100}%`
                          : "0%",
                      height: "100%",
                      bgcolor: item.color,
                      borderRadius: 5,
                      transition: "width 0.4s ease",
                    }}
                  />
                </Box>
              </Box>
            ))}

            <Typography
              color={COLORS.secondary}
              variant="caption"
            >
              Based on the latest tower metrics and ML risk levels.
            </Typography>
          </CardContent>
        </Card>
      </Box>

      {/* Recent Alerts and Incidents */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            lg: "1fr 1fr",
          },
          gap: 3,
        }}
      >
        {/* Recent Alerts */}
        <Card
          sx={{
            bgcolor: COLORS.card,
            color: COLORS.primary,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 2,
            minWidth: 0,
          }}
        >
          <CardContent>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 2,
              }}
            >
              <Typography variant="h6" fontWeight={600}>
                Recent Alerts
              </Typography>

              <Button
                size="small"
                endIcon={<ArrowForwardRounded />}
                onClick={() => navigate("/alerts")}
                sx={{ color: COLORS.accent }}
              >
                View All
              </Button>
            </Box>

            {recentAlerts.length === 0 ? (
              <Typography color={COLORS.secondary} py={3}>
                No alerts available.
              </Typography>
            ) : (
              recentAlerts.map((alert) => (
                <Box
                  key={alert.id}
                  sx={{
                    py: 1.5,
                    borderBottom: `1px solid ${COLORS.border}`,
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: 1,
                    }}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography fontWeight={600} variant="body2">
                        {alert.towerName || alert.towerId}
                      </Typography>

                      <Typography
                        color={COLORS.secondary}
                        variant="body2"
                        sx={{ mt: 0.5, overflowWrap: "anywhere" }}
                      >
                        {alert.message}
                      </Typography>

                      <Typography
                        color={COLORS.secondary}
                        variant="caption"
                      >
                        {formatDate(alert.createdAt)}
                      </Typography>
                    </Box>

                    <Chip
                      size="small"
                      label={alert.status}
                      color={getStatusColor(alert.status)}
                    />
                  </Box>
                </Box>
              ))
            )}
          </CardContent>
        </Card>

        {/* Recent Incidents */}
        <Card
          sx={{
            bgcolor: COLORS.card,
            color: COLORS.primary,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 2,
            minWidth: 0,
          }}
        >
          <CardContent>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 2,
              }}
            >
              <Typography variant="h6" fontWeight={600}>
                Recent Incidents
              </Typography>

              <Button
                size="small"
                endIcon={<ArrowForwardRounded />}
                onClick={() => navigate("/incidents")}
                sx={{ color: COLORS.accent }}
              >
                View All
              </Button>
            </Box>

            {recentIncidents.length === 0 ? (
              <Typography color={COLORS.secondary} py={3}>
                No incidents available.
              </Typography>
            ) : (
              recentIncidents.map((incident) => (
                <Box
                  key={incident.id}
                  onClick={() =>
                    navigate(`/incidents/${incident.id}`)
                  }
                  sx={{
                    py: 1.5,
                    borderBottom: `1px solid ${COLORS.border}`,
                    cursor: "pointer",
                    "&:hover": {
                      bgcolor: "rgba(56, 189, 248, 0.04)",
                    },
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: 1,
                    }}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography fontWeight={600} variant="body2">
                        {incident.incidentNumber}
                      </Typography>

                      <Typography
                        color={COLORS.secondary}
                        variant="body2"
                      >
                        {incident.towerName} · {incident.priority}
                      </Typography>

                      <Typography
                        color={COLORS.secondary}
                        variant="caption"
                      >
                        {formatDate(incident.openedAt)}
                      </Typography>
                    </Box>

                    <Chip
                      size="small"
                      label={incident.status}
                      color={getStatusColor(incident.status)}
                    />
                  </Box>
                </Box>
              ))
            )}
          </CardContent>
        </Card>
      </Box>

      {/* Refresh Information */}
      <Typography
        color={COLORS.secondary}
        variant="caption"
        sx={{
          display: "block",
          textAlign: "right",
          mt: 3,
        }}
      >
        Dashboard refreshes automatically every 5 seconds.
      </Typography>

    </Box>
  );
}

export default Dashboard;
