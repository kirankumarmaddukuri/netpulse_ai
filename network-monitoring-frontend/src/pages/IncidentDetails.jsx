
import { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import {
  Box,
  Paper,
  Typography,
  Grid,
  Chip,
  Button,
  CircularProgress,
  Alert,
  Divider,
  Stack,
  FormControl,
  Select,
  MenuItem,
} from "@mui/material";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import RefreshIcon from "@mui/icons-material/Refresh";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import FormattedReport from "../components/FormattedReport";

import {
  getIncidentById,
  getAlertsByIncidentId,
  getReportsByIncidentId,
  updateIncidentStatus,
  generateIncidentReport,
} from "../services/api";

const COLORS = {
  background: "#080D18",
  card: "#111B2E",
  border: "#233047",
  primary: "#F1F5F9",
  secondary: "#94A3B8",
  accent: "#38BDF8",
  success: "#22C55E",
  warning: "#F59E0B",
  danger: "#EF4444",
};

const statusColors = {
  OPEN: COLORS.warning,
  INVESTIGATING: COLORS.accent,
  RESOLVED: COLORS.success,
  ACTIVE: COLORS.danger,
  ACKNOWLEDGED: COLORS.warning,
};

const priorityColors = {
  CRITICAL: COLORS.danger,
  HIGH: COLORS.warning,
  MEDIUM: COLORS.accent,
  LOW: COLORS.success,
};

function formatDate(value) {
  if (!value) return "Not available";

  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function InfoCard({ label, value }) {
  return (
    <Paper
      sx={{
        p: 2.5,
        bgcolor: COLORS.card,
        border: `1px solid ${COLORS.border}`,
        borderRadius: 2,
      }}
    >
      <Typography variant="body2" sx={{ color: COLORS.secondary }}>
        {label}
      </Typography>

      <Typography
        variant="h6"
        fontWeight={600}
        sx={{ color: COLORS.primary, mt: 1, overflowWrap: "anywhere" }}
      >
        {value ?? "N/A"}
      </Typography>
    </Paper>
  );
}

function IncidentDetails() {
  const { incidentId } = useParams();
  const navigate = useNavigate();

  const [incident, setIncident] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [reports, setReports] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);
  const [generating, setGenerating] = useState(false);

  const [message, setMessage] = useState("");

  const fetchDetails = useCallback(async () => {
    try {
      setError("");

      const [incidentData, alertData, reportData] =
        await Promise.all([
          getIncidentById(incidentId),
          getAlertsByIncidentId(incidentId),
          getReportsByIncidentId(incidentId),
        ]);

      setIncident(incidentData);
      setAlerts(alertData);
      setReports(reportData);
    } catch (err) {
      console.error("Failed to load incident details:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load incident details."
      );
    } finally {
      setLoading(false);
    }
  }, [incidentId]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  const handleStatusChange = async (event) => {
    const newStatus = event.target.value;

    try {
      setUpdating(true);
      setMessage("");
      setError("");

      const updatedIncident = await updateIncidentStatus(
        incidentId,
        newStatus
      );

      setIncident(updatedIncident);
      setMessage(`Incident status updated to ${newStatus}.`);
    } catch (err) {
      console.error("Status update failed:", err);

      setError(
        err.response?.data?.message ||
        "Unable to update incident status."
      );
    } finally {
      setUpdating(false);
    }
  };

  const handleGenerateReport = async () => {
    try {
      setGenerating(true);
      setMessage("");
      setError("");

      await generateIncidentReport(incidentId);

      const updatedReports =
        await getReportsByIncidentId(incidentId);

      setReports(updatedReports);
      setMessage("AI incident report generated successfully.");
    } catch (err) {
      console.error("Report generation failed:", err);

      setError(
        err.response?.data?.message ||
        "Unable to generate AI report."
      );
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 8 }}>
        <CircularProgress sx={{ color: COLORS.accent }} />
      </Box>
    );
  }

  if (error && !incident) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error}</Alert>
        <Button sx={{ mt: 2 }} onClick={() => navigate("/incidents")}>
          Back to Incidents
        </Button>
      </Box>
    );
  }

  if (!incident) return null;

  const allowedNextStatuses =
    incident.status === "OPEN"
      ? ["INVESTIGATING"]
      : incident.status === "INVESTIGATING"
        ? ["RESOLVED"]
        : [];

  return (
    <Box sx={{ color: COLORS.primary }}>

      {/* Header */}
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        flexWrap="wrap"
        gap={2}
        mb={3}
      >
        <Box>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate("/incidents")}
            sx={{ color: COLORS.secondary, mb: 1 }}
          >
            Back to Incidents
          </Button>

          <Typography
            variant="h5"
            fontWeight={700}
            sx={{ color: COLORS.primary }}
          >
            Incident Details
          </Typography>

          <Typography variant="body2" sx={{ color: COLORS.secondary }}>
            {incident.incidentNumber}
          </Typography>
        </Box>

        <Button
          startIcon={<RefreshIcon />}
          onClick={fetchDetails}
          variant="outlined"
          sx={{ color: COLORS.accent, borderColor: COLORS.border }}
        >
          Refresh
        </Button>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {message && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {message}
        </Alert>
      )}

      {/* Incident overview */}
      <Typography
        variant="h6"
        fontWeight={600}
        sx={{ color: COLORS.primary, mb: 2 }}
      >
        Incident Overview
      </Typography>

      <Grid container spacing={2} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <InfoCard label="Incident Number" value={incident.incidentNumber} />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <InfoCard label="Tower Name" value={incident.towerName} />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <InfoCard label="Tower ID" value={incident.towerId} />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <InfoCard label="Associated Alerts" value={incident.alertCount} />
        </Grid>
      </Grid>

      {/* Status and priority */}
      <Paper
        sx={{
          p: 3,
          mb: 4,
          bgcolor: COLORS.card,
          border: `1px solid ${COLORS.border}`,
          borderRadius: 2,
        }}
      >
        <Typography
          variant="h6"
          fontWeight={600}
          sx={{ color: COLORS.primary, mb: 2 }}
        >
          Incident Management
        </Typography>

        <Stack direction="row" spacing={4} flexWrap="wrap" useFlexGap>
          <Box>
            <Typography
              variant="body2"
              sx={{ color: COLORS.secondary, mb: 1 }}
            >
              Priority
            </Typography>

            <Chip
              label={incident.priority}
              sx={{
                bgcolor: `${priorityColors[incident.priority]}20`,
                color: priorityColors[incident.priority],
                fontWeight: 700,
              }}
            />
          </Box>

          <Box>
            <Typography
              variant="body2"
              sx={{ color: COLORS.secondary, mb: 1 }}
            >
              Current Status
            </Typography>

            <Chip
              label={incident.status}
              sx={{
                bgcolor: `${statusColors[incident.status]}20`,
                color: statusColors[incident.status],
                fontWeight: 700,
              }}
            />
          </Box>

          <Box>
            <Typography
              variant="body2"
              sx={{ color: COLORS.secondary, mb: 1 }}
            >
              Update Status
            </Typography>

            <FormControl size="small" sx={{ minWidth: 180 }}>
              <Select
                value=""
                displayEmpty
                disabled={updating || allowedNextStatuses.length === 0}
                onChange={handleStatusChange}
                sx={{
                  color: COLORS.primary,
                  ".MuiOutlinedInput-notchedOutline": {
                    borderColor: COLORS.border,
                  },
                }}
              >
                <MenuItem value="" disabled>
                  {updating ? "Updating..." : "Select next status"}
                </MenuItem>

                {allowedNextStatuses.map((status) => (
                  <MenuItem key={status} value={status}>
                    {status}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </Stack>

        <Divider sx={{ borderColor: COLORS.border, my: 3 }} />

        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" sx={{ color: COLORS.secondary }}>
              Opened At
            </Typography>
            <Typography sx={{ color: COLORS.primary, mt: 1 }}>
              {formatDate(incident.openedAt)}
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="body2" sx={{ color: COLORS.secondary }}>
              Resolved At
            </Typography>
            <Typography sx={{ color: COLORS.primary, mt: 1 }}>
              {formatDate(incident.resolvedAt)}
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* Associated alerts */}
      <Typography
        variant="h6"
        fontWeight={600}
        sx={{ color: COLORS.primary, mb: 2 }}
      >
        Associated Alerts ({alerts.length})
      </Typography>

      <Stack spacing={2} mb={4}>
        {alerts.length === 0 ? (
          <Paper sx={{ p: 3, bgcolor: COLORS.card, color: COLORS.secondary }}>
            No alerts associated with this incident.
          </Paper>
        ) : (
          alerts.map((alert) => (
            <Paper
              key={alert.id}
              sx={{
                p: 2.5,
                bgcolor: COLORS.card,
                border: `1px solid ${COLORS.border}`,
                borderRadius: 2,
              }}
            >
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                flexWrap="wrap"
                gap={1}
              >
                <Typography fontWeight={600} sx={{ color: COLORS.primary }}>
                  Alert #{alert.id}
                </Typography>

                <Chip
                  label={alert.status}
                  size="small"
                  sx={{
                    color: statusColors[alert.status] || COLORS.secondary,
                    bgcolor: `${statusColors[alert.status] || COLORS.secondary}20`,
                  }}
                />
              </Stack>

              <Typography sx={{ color: COLORS.secondary, mt: 1 }}>
                {alert.message}
              </Typography>

              <Typography variant="caption" sx={{ color: COLORS.secondary }}>
                Created: {formatDate(alert.createdAt)}
              </Typography>
            </Paper>
          ))
        )}
      </Stack>

      {/* AI reports */}
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        flexWrap="wrap"
        gap={2}
        mb={2}
      >
        <Typography
          variant="h6"
          fontWeight={600}
          sx={{ color: COLORS.primary }}
        >
          AI Incident Reports ({reports.length})
        </Typography>

        <Button
          variant="contained"
          startIcon={
            generating
              ? <CircularProgress size={18} color="inherit" />
              : <AutoAwesomeIcon />
          }
          disabled={generating}
          onClick={handleGenerateReport}
          sx={{
            bgcolor: COLORS.accent,
            color: "#08111F",
            fontWeight: 700,
            "&:hover": { bgcolor: "#0EA5E9" },
          }}
        >
          {generating ? "Generating..." : "Generate AI Report"}
        </Button>
      </Stack>

      <Stack spacing={2}>
        {reports.length === 0 ? (
          <Paper
            sx={{
              p: 3,
              bgcolor: COLORS.card,
              border: `1px solid ${COLORS.border}`,
              color: COLORS.secondary,
            }}
          >
            <DescriptionOutlinedIcon sx={{ mb: 1 }} />
            <Typography sx={{ color: COLORS.secondary }}>
              No AI reports generated yet.
            </Typography>
          </Paper>
        ) : (
          reports.map((report) => (
            <Paper
              key={report.id}
              sx={{
                p: 3,
                bgcolor: COLORS.card,
                border: `1px solid ${COLORS.border}`,
                borderRadius: 2,
              }}
            >
              <Stack
                direction="row"
                justifyContent="space-between"
                flexWrap="wrap"
                gap={1}
                mb={2}
              >
                <Typography fontWeight={700} sx={{ color: COLORS.primary }}>
                  Report #{report.id}
                </Typography>

                <Typography
                  variant="caption"
                  sx={{ color: COLORS.secondary }}
                >
                  {formatDate(report.generatedAt)}
                </Typography>
              </Stack>

              <Typography
                variant="body2"
                sx={{ color: COLORS.secondary, mb: 2 }}
              >
                Model: {report.modelName || "Gemini"}
              </Typography>

              <Divider sx={{ borderColor: COLORS.border, mb: 2 }} />

              <FormattedReport content={report.generatedReport} />
            </Paper>
          ))
        )}
      </Stack>
    </Box>
  );
}

export default IncidentDetails;
