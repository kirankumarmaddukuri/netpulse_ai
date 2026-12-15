import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Paper,
  Typography,
  TextField,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  CircularProgress,
  Alert,
} from "@mui/material";


import { useNavigate } from "react-router-dom";
import SearchIcon from "@mui/icons-material/Search";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import ErrorOutlineOutlinedIcon from "@mui/icons-material/ErrorOutlineOutlined";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";

import { getIncidents } from "../services/api";

const COLORS = {
  bg: "#080D18",
  card: "#111B2E",
  border: "#233047",
  primary: "#F1F5F9",
  secondary: "#94A3B8",
  accent: "#38BDF8",
  success: "#22C55E",
  warning: "#F59E0B",
  danger: "#EF4444",
};

function SummaryCard({ title, count, icon, color }) {
  return (
    <Paper
      sx={{
        p: 2.5,
        bgcolor: COLORS.card,
        border: `1px solid ${COLORS.border}`,
        borderRadius: 2,
      }}
    >
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Box>
          <Typography sx={{ color: COLORS.secondary, fontSize: 13 }}>
            {title}
          </Typography>
          <Typography
            variant="h4"
            fontWeight={700}
            sx={{ color: COLORS.primary, mt: 1 }}
          >
            {count}
          </Typography>
        </Box>
        <Box sx={{ color, fontSize: 32 }}>{icon}</Box>
      </Box>
    </Paper>
  );
}

function getStatusColor(status) {
  switch (status?.toUpperCase()) {
    case "OPEN":
      return "warning";
    case "INVESTIGATING":
      return "info";
    case "RESOLVED":
      return "success";
    default:
      return "default";
  }
}

function getPriorityColor(priority) {
  switch (priority?.toUpperCase()) {
    case "CRITICAL":
      return "error";
    case "HIGH":
      return "warning";
    case "MEDIUM":
      return "info";
    case "LOW":
      return "success";
    default:
      return "default";
  }
}

function Incidents() {
  const navigate = useNavigate();
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const fetchIncidents = async () => {
    try {
      const data = await getIncidents();
      setIncidents(data);
      setError("");
    } catch (err) {
      console.error("Failed to fetch incidents:", err);
      setError("Unable to load incidents. Please check the backend connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
    const interval = setInterval(fetchIncidents, 5000);
    return () => clearInterval(interval);
  }, []);

  const summary = useMemo(() => ({
    total: incidents.length,
    open: incidents.filter((i) => i.status?.toUpperCase() === "OPEN").length,
    investigating: incidents.filter(
      (i) => i.status?.toUpperCase() === "INVESTIGATING"
    ).length,
    resolved: incidents.filter(
      (i) => i.status?.toUpperCase() === "RESOLVED"
    ).length,
  }), [incidents]);

  const filteredIncidents = useMemo(() => {
    return incidents.filter((incident) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        incident.incidentNumber?.toLowerCase().includes(searchText) ||
        incident.towerId?.toLowerCase().includes(searchText) ||
        incident.towerName?.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "ALL" ||
        incident.status?.toUpperCase() === statusFilter;

      const matchesPriority =
        priorityFilter === "ALL" ||
        incident.priority?.toUpperCase() === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [incidents, search, statusFilter, priorityFilter]);

  const paginatedIncidents = filteredIncidents.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <Box>
      <Box mb={3}>
        <Typography
          variant="h4"
          fontWeight={700}
          sx={{ color: COLORS.primary }}
        >
          Network Incidents
        </Typography>
        <Typography sx={{ color: COLORS.secondary, mt: 1 }}>
          Monitor, track and manage network incidents across towers.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, minmax(0, 1fr))",
            lg: "repeat(4, minmax(0, 1fr))",
          },
          gap: 2,
          mb: 3,
        }}
      >
        <SummaryCard
          title="Total Incidents"
          count={summary.total}
          icon={<ErrorOutlineOutlinedIcon />}
          color={COLORS.accent}
        />
        <SummaryCard
          title="Open Incidents"
          count={summary.open}
          icon={<WarningAmberOutlinedIcon />}
          color={COLORS.warning}
        />
        <SummaryCard
          title="Investigating"
          count={summary.investigating}
          icon={<AutorenewIcon />}
          color={COLORS.accent}
        />
        <SummaryCard
          title="Resolved"
          count={summary.resolved}
          icon={<CheckCircleOutlinedIcon />}
          color={COLORS.success}
        />
      </Box>

      <Paper
        sx={{
          p: 2,
          mb: 2,
          bgcolor: COLORS.card,
          border: `1px solid ${COLORS.border}`,
          borderRadius: 2,
        }}
      >
        <Box
          display="flex"
          gap={2}
          flexWrap="wrap"
          alignItems="center"
        >
          <TextField
            placeholder="Search incident or tower..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            size="small"
            sx={{
              flex: 1,
              minWidth: 220,
              "& .MuiInputBase-root": { color: COLORS.primary },
              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: COLORS.border,
              },
            }}
            InputProps={{
              startAdornment: (
                <SearchIcon sx={{ color: COLORS.secondary, mr: 1 }} />
              ),
            }}
          />

          <TextField
            select
            size="small"
            label="Status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(0);
            }}
            sx={{
              minWidth: 150,
              "& .MuiInputBase-root": { color: COLORS.primary },
              "& .MuiInputLabel-root": { color: COLORS.secondary },
              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: COLORS.border,
              },
            }}
          >
            <MenuItem value="ALL">All Status</MenuItem>
            <MenuItem value="OPEN">Open</MenuItem>
            <MenuItem value="INVESTIGATING">Investigating</MenuItem>
            <MenuItem value="RESOLVED">Resolved</MenuItem>
          </TextField>

          <TextField
            select
            size="small"
            label="Priority"
            value={priorityFilter}
            onChange={(e) => {
              setPriorityFilter(e.target.value);
              setPage(0);
            }}
            sx={{
              minWidth: 150,
              "& .MuiInputBase-root": { color: COLORS.primary },
              "& .MuiInputLabel-root": { color: COLORS.secondary },
              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: COLORS.border,
              },
            }}
          >
            <MenuItem value="ALL">All Priorities</MenuItem>
            <MenuItem value="CRITICAL">Critical</MenuItem>
            <MenuItem value="HIGH">High</MenuItem>
            <MenuItem value="MEDIUM">Medium</MenuItem>
            <MenuItem value="LOW">Low</MenuItem>
          </TextField>
        </Box>
      </Paper>

      <TableContainer
        component={Paper}
        sx={{
          bgcolor: COLORS.card,
          border: `1px solid ${COLORS.border}`,
          borderRadius: 2,
        }}
      >
        <Table>
          <TableHead>
            <TableRow>
              {[
                "Incident ID",
                "Tower",
                "Priority",
                "Status",
                "Opened At",
                "Alerts",
              ].map((heading) => (
                <TableCell
                  key={heading}
                  sx={{
                    color: COLORS.secondary,
                    fontWeight: 700,
                    borderBottom: `1px solid ${COLORS.border}`,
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
                <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
                  <CircularProgress size={28} />
                </TableCell>
              </TableRow>
            ) : paginatedIncidents.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  align="center"
                  sx={{ color: COLORS.secondary, py: 5 }}
                >
                  No incidents found.
                </TableCell>
              </TableRow>
            ) : (
              paginatedIncidents.map((incident) => (
                <TableRow key={incident.id} hover>
                  <TableCell>
  <Typography
    onClick={() => navigate(`/incidents/${incident.id}`)}
    sx={{
      color: COLORS.accent,
      cursor: "pointer",
      fontWeight: 600,
      "&:hover": {
        textDecoration: "underline",
      },
    }}
  >
    {incident.incidentNumber}
  </Typography>
</TableCell>

                  <TableCell sx={{ color: COLORS.primary }}>
                    <Typography
                      fontWeight={600}
                      sx={{ color: COLORS.primary }}
                    >
                      {incident.towerName}
                    </Typography>
                    <Typography
                      sx={{ color: COLORS.secondary, fontSize: 12 }}
                    >
                      {incident.towerId}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={incident.priority}
                      color={getPriorityColor(incident.priority)}
                      size="small"
                    />
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={incident.status}
                      color={getStatusColor(incident.status)}
                      size="small"
                    />
                  </TableCell>

                  <TableCell sx={{ color: COLORS.secondary }}>
                    {incident.openedAt
                      ? new Date(incident.openedAt).toLocaleString()
                      : "-"}
                  </TableCell>

                  <TableCell sx={{ color: COLORS.primary }}>
                    {incident.alertCount ?? 0}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        <TablePagination
          component="div"
          count={filteredIncidents.length}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25]}
          sx={{
            color: COLORS.secondary,
            borderTop: `1px solid ${COLORS.border}`,
            "& .MuiTablePagination-selectIcon": { color: COLORS.secondary },
            "& .MuiIconButton-root": { color: COLORS.primary },
          }}
        />
      </TableContainer>
    </Box>
  );
}

export default Incidents;
