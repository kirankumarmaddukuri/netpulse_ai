
import { useEffect, useMemo, useState } from "react";
import {
  Alert as MuiAlert,
  Box,
  Button,
  Chip,
  CircularProgress,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
} from "@mui/material";

import SearchIcon from "@mui/icons-material/Search";
import NotificationsActiveOutlinedIcon from "@mui/icons-material/NotificationsActiveOutlined";
// import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import ErrorOutlineOutlinedIcon from "@mui/icons-material/ErrorOutlineOutlined";

import {
  getAlerts,
  acknowledgeAlert,
  resolveAlert,
} from "../services/api";

const COLORS = {
  background: "#080D18",
  card: "#111B2E",
  border: "#233047",
  text: "#F1F5F9",
  secondary: "#94A3B8",
  accent: "#38BDF8",
  danger: "#EF4444",
  warning: "#F59E0B",
  success: "#22C55E",
};

function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [processingId, setProcessingId] = useState(null);

  const fetchAlerts = async () => {
    try {
      const data = await getAlerts();
      setAlerts(data);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Unable to fetch alerts from the backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();

    const interval = setInterval(fetchAlerts, 5000);

    return () => clearInterval(interval);
  }, []);

  const counts = useMemo(() => ({
    total: alerts.length,
    active: alerts.filter(a => a.status === "ACTIVE").length,
    acknowledged: alerts.filter(a => a.status === "ACKNOWLEDGED").length,
    resolved: alerts.filter(a => a.status === "RESOLVED").length,
  }), [alerts]);

  const filteredAlerts = useMemo(() => {
    return alerts.filter(alert => {
      const matchesSearch =
        alert.towerName?.toLowerCase().includes(search.toLowerCase()) ||
        alert.towerId?.toLowerCase().includes(search.toLowerCase()) ||
        alert.message?.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "ALL" || alert.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [alerts, search, statusFilter]);

  const handleAction = async (id, action) => {
    try {
      setProcessingId(id);

      if (action === "acknowledge") {
        await acknowledgeAlert(id);
      } else {
        await resolveAlert(id);
      }

      await fetchAlerts();
    } catch (err) {
      console.error(err);
      setError(`Unable to ${action} alert #${id}.`);
    } finally {
      setProcessingId(null);
    }
  };

  const statusColor = {
    ACTIVE: COLORS.danger,
    ACKNOWLEDGED: COLORS.warning,
    RESOLVED: COLORS.success,
  };

  const summaryCards = [
    {
      title: "Total Alerts",
      value: counts.total,
      icon: <NotificationsActiveOutlinedIcon />,
      color: COLORS.accent,
    },
    {
      title: "Active",
      value: counts.active,
      icon: <ErrorOutlineOutlinedIcon />,
      color: COLORS.danger,
    },
    {
      title: "Acknowledged",
      value: counts.acknowledged,
      icon: <PendingActionsIcon />,
      color: COLORS.warning,
    },
    {
      title: "Resolved",
      value: counts.resolved,
      icon: <CheckCircleOutlinedIcon />,
      color: COLORS.success,
    },
  ];

  return (
    <Box sx={{ color: COLORS.text }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        mb={3}
        spacing={1}
      >
        <Box>
          <Typography variant="h4" fontWeight={700}>
            Network Alerts
          </Typography>
          <Typography sx={{ color: COLORS.secondary, mt: 0.5 }}>
            Monitor and manage network alerts across your infrastructure.
          </Typography>
        </Box>

        <Chip
          label="Live Monitoring · 5 sec refresh"
          sx={{
            color: COLORS.success,
            border: `1px solid ${COLORS.border}`,
            backgroundColor: COLORS.card,
          }}
        />
      </Stack>

      {error && (
        <MuiAlert severity="error" sx={{ mb: 2 }}>
          {error}
        </MuiAlert>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr 1fr",
            md: "repeat(4, 1fr)",
          },
          gap: 2,
          mb: 3,
        }}
      >
        {summaryCards.map((card) => (
          <Paper
            key={card.title}
            sx={{
              p: 2.5,
              backgroundColor: COLORS.card,
              border: `1px solid ${COLORS.border}`,
              borderRadius: 2,
              color: COLORS.text,
            }}
          >
            <Stack direction="row" justifyContent="space-between">
              <Typography sx={{ color: COLORS.secondary }}>
                {card.title}
              </Typography>
              <Box sx={{ color: card.color }}>{card.icon}</Box>
            </Stack>

            <Typography variant="h4" fontWeight={700} mt={1}>
              {loading ? "..." : card.value}
            </Typography>
          </Paper>
        ))}
      </Box>

      <Paper
        sx={{
          backgroundColor: COLORS.card,
          border: `1px solid ${COLORS.border}`,
          borderRadius: 2,
          color: COLORS.text,
        }}
      >
        <Stack
          direction={{ xs: "column", md: "row" }}
          justifyContent="space-between"
          spacing={2}
          p={2.5}
        >
          <Box>
            <Typography variant="h6" fontWeight={600}>
              Alert Management
            </Typography>
            <Typography variant="body2" sx={{ color: COLORS.secondary }}>
              {filteredAlerts.length} alerts found
            </Typography>
          </Box>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              size="small"
              placeholder="Search tower or message..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
              sx={{
                minWidth: { sm: 250 },
                "& .MuiInputBase-root": {
                  color: COLORS.text,
                  backgroundColor: COLORS.background,
                },
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: COLORS.border,
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: COLORS.secondary }} />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              select
              size="small"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(0);
              }}
              sx={{
                minWidth: 150,
                "& .MuiInputBase-root": {
                  color: COLORS.text,
                  backgroundColor: COLORS.background,
                },
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: COLORS.border,
                },
                "& .MuiSvgIcon-root": { color: COLORS.secondary },
              }}
            >
              <MenuItem value="ALL">All Status</MenuItem>
              <MenuItem value="ACTIVE">Active</MenuItem>
              <MenuItem value="ACKNOWLEDGED">Acknowledged</MenuItem>
              <MenuItem value="RESOLVED">Resolved</MenuItem>
            </TextField>
          </Stack>
        </Stack>

        <TableContainer sx={{ overflowX: "auto" }}>
          <Table>
            <TableHead>
              <TableRow>
                {[
                  "Alert",
                  "Tower",
                  "Location",
                  "Message",
                  "Status",
                  "Created At",
                  "Actions",
                ].map((heading) => (
                  <TableCell
                    key={heading}
                    sx={{
                      color: COLORS.secondary,
                      borderColor: COLORS.border,
                      fontWeight: 600,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {heading}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 5 }}>
                    <CircularProgress size={28} />
                  </TableCell>
                </TableRow>
              ) : filteredAlerts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 5, color: COLORS.secondary }}>
                    No alerts found.
                  </TableCell>
                </TableRow>
              ) : (
                filteredAlerts
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((alert) => (
                    <TableRow
                      key={alert.id}
                      hover
                      sx={{
                        "&:hover": { backgroundColor: "#172338 !important" },
                        "& td": { borderColor: COLORS.border },
                      }}
                    >
                      <TableCell sx={{ color: COLORS.text }}>
                        #{alert.id}
                      </TableCell>

                      <TableCell sx={{ minWidth: 170, color: COLORS.text }}>
                        <Typography fontWeight={600}>
                          {alert.towerName}
                        </Typography>
                        <Typography variant="caption" sx={{ color: COLORS.secondary }}>
                          {alert.towerId}
                        </Typography>
                      </TableCell>

                      <TableCell sx={{ color: COLORS.secondary }}>
                        {alert.location || "N/A"}
                      </TableCell>

                      <TableCell sx={{ minWidth: 260, maxWidth: 350, color: COLORS.text }}>
                        {alert.message}
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={alert.status}
                          size="small"
                          sx={{
                            color: statusColor[alert.status] || COLORS.text,
                            backgroundColor: `${statusColor[alert.status] || COLORS.secondary}20`,
                            border: `1px solid ${statusColor[alert.status] || COLORS.border}60`,
                            fontWeight: 600,
                          }}
                        />
                      </TableCell>

                      <TableCell sx={{ minWidth: 170, color: COLORS.secondary }}>
                        {new Date(alert.createdAt).toLocaleString()}
                      </TableCell>

                      <TableCell sx={{ minWidth: 190 }}>
                        <Stack direction="row" spacing={1}>
                          {alert.status === "ACTIVE" && (
                            <Button
                              size="small"
                              disabled={processingId === alert.id}
                              onClick={() => handleAction(alert.id, "acknowledge")}
                              sx={{ color: COLORS.warning }}
                            >
                              Acknowledge
                            </Button>
                          )}

                          {alert.status !== "RESOLVED" && (
                            <Button
                              size="small"
                              disabled={processingId === alert.id}
                              onClick={() => handleAction(alert.id, "resolve")}
                              sx={{ color: COLORS.success }}
                            >
                              Resolve
                            </Button>
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={filteredAlerts.length}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(Number(e.target.value));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25, 50]}
          sx={{
            color: COLORS.secondary,
            borderTop: `1px solid ${COLORS.border}`,
            "& .MuiSvgIcon-root": { color: COLORS.secondary },
          }}
        />
      </Paper>
    </Box>
  );
}

export default Alerts;
