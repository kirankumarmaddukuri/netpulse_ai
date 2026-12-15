
import { useEffect, useMemo, useState } from "react";

import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  FormControl,
  Grid,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";

import SearchIcon from "@mui/icons-material/Search";
import CellTowerIcon from "@mui/icons-material/CellTower";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import ErrorOutlineOutlinedIcon from "@mui/icons-material/ErrorOutlineOutlined";

import { getTowers } from "../services/api";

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

function getTowerStatus(tower) {
  if (!tower.active) return "INACTIVE";

  if (
    tower.riskLevel === "CRITICAL" ||
    (tower.outageProbability ?? 0) > 0.8 ||
    (tower.packetLoss ?? 0) > 5 ||
    (tower.latency ?? 0) > 200 ||
    (tower.cpuUsage ?? 0) > 90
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

function getStatusColor(status) {
  switch (status) {
    case "HEALTHY":
      return COLORS.success;
    case "WARNING":
      return COLORS.warning;
    case "CRITICAL":
      return COLORS.danger;
    default:
      return COLORS.secondary;
  }
}

function SummaryCard({ title, value, icon, color }) {
  return (
    <Paper
      sx={{
        p: 2.5,
        bgcolor: COLORS.card,
        border: `1px solid ${COLORS.border}`,
        borderRadius: 2,
      }}
    >
      <Stack direction="row" justifyContent="space-between">
        <Box>
          <Typography variant="body2" sx={{ color: COLORS.secondary }}>
            {title}
          </Typography>

          <Typography
            variant="h4"
            fontWeight={700}
            sx={{ color: COLORS.primary, mt: 1 }}
          >
            {value}
          </Typography>
        </Box>

        <Box sx={{ color, display: "flex", alignItems: "center" }}>
          {icon}
        </Box>
      </Stack>
    </Paper>
  );
}

function Towers() {
    const navigate = useNavigate();
  const [towers, setTowers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [cityFilter, setCityFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    let isMounted = true;

    const fetchTowers = async () => {
      try {
        const data = await getTowers();

        if (isMounted) {
          setTowers(data);
          setError("");
        }
      } catch (err) {
        console.error("Failed to fetch towers:", err);

        if (isMounted) {
          setError("Unable to load tower information.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchTowers();

    const interval = setInterval(fetchTowers, 5000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const enrichedTowers = useMemo(
    () =>
      towers.map((tower) => ({
        ...tower,
        status: getTowerStatus(tower),
      })),
    [towers]
  );

  const summary = useMemo(
    () => ({
      total: enrichedTowers.length,
      healthy: enrichedTowers.filter(
        (tower) => tower.status === "HEALTHY"
      ).length,
      warning: enrichedTowers.filter(
        (tower) => tower.status === "WARNING"
      ).length,
      critical: enrichedTowers.filter(
        (tower) => tower.status === "CRITICAL"
      ).length,
    }),
    [enrichedTowers]
  );

  const cities = useMemo(
    () => [...new Set(towers.map((tower) => tower.city))].sort(),
    [towers]
  );

  const filteredTowers = useMemo(() => {
    return enrichedTowers.filter((tower) => {
      const searchMatch = [
        tower.towerId,
        tower.towerName,
        tower.city,
        tower.area,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const cityMatch =
        cityFilter === "ALL" || tower.city === cityFilter;

      const statusMatch =
        statusFilter === "ALL" || tower.status === statusFilter;

      return searchMatch && cityMatch && statusMatch;
    });
  }, [enrichedTowers, search, cityFilter, statusFilter]);

  const paginatedTowers = filteredTowers.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 8 }}>
        <CircularProgress sx={{ color: COLORS.accent }} />
      </Box>
    );
  }

  return (
    <Box sx={{ color: COLORS.primary }}>
      {/* Header */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        mb={3}
      >
        <Box>
          <Typography variant="h5" fontWeight={700}>
            Tower Fleet
          </Typography>

          <Typography
            variant="body2"
            sx={{ color: COLORS.secondary, mt: 0.5 }}
          >
            Monitor network towers and their latest health metrics
          </Typography>
        </Box>

        <CellTowerIcon
          sx={{ color: COLORS.accent, fontSize: 36 }}
        />
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Summary Cards */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <SummaryCard
            title="Total Towers"
            value={summary.total}
            icon={<CellTowerIcon fontSize="large" />}
            color={COLORS.accent}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <SummaryCard
            title="Healthy"
            value={summary.healthy}
            icon={<CheckCircleOutlinedIcon fontSize="large" />}
            color={COLORS.success}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <SummaryCard
            title="Warning"
            value={summary.warning}
            icon={<WarningAmberOutlinedIcon fontSize="large" />}
            color={COLORS.warning}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <SummaryCard
            title="Critical"
            value={summary.critical}
            icon={<ErrorOutlineOutlinedIcon fontSize="large" />}
            color={COLORS.danger}
          />
        </Grid>
      </Grid>

      {/* Filters */}
      <Paper
        sx={{
          p: 2,
          mb: 3,
          bgcolor: COLORS.card,
          border: `1px solid ${COLORS.border}`,
          borderRadius: 2,
        }}
      >
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={2}
        >
          <TextField
            fullWidth
            size="small"
            placeholder="Search tower ID, name, city or area..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            InputProps={{
              startAdornment: (
                <SearchIcon sx={{ color: COLORS.secondary, mr: 1 }} />
              ),
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                color: COLORS.primary,
                "& fieldset": { borderColor: COLORS.border },
              },
            }}
          />

          <FormControl size="small" sx={{ minWidth: 160 }}>
            <Select
              value={cityFilter}
              onChange={(e) => {
                setCityFilter(e.target.value);
                setPage(0);
              }}
              sx={{
                color: COLORS.primary,
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: COLORS.border,
                },
              }}
            >
              <MenuItem value="ALL">All Cities</MenuItem>
              {cities.map((city) => (
                <MenuItem key={city} value={city}>
                  {city}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 160 }}>
            <Select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(0);
              }}
              sx={{
                color: COLORS.primary,
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: COLORS.border,
                },
              }}
            >
              <MenuItem value="ALL">All Status</MenuItem>
              <MenuItem value="HEALTHY">Healthy</MenuItem>
              <MenuItem value="WARNING">Warning</MenuItem>
              <MenuItem value="CRITICAL">Critical</MenuItem>
              <MenuItem value="INACTIVE">Inactive</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      </Paper>

      {/* Tower Table */}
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
                "Tower",
                "Location",
                "Latency",
                "Packet Loss",
                "CPU",
                "Outage Probability",
                "Risk",
                "Status",
              ].map((heading) => (
                <TableCell
                  key={heading}
                  sx={{
                    color: COLORS.secondary,
                    borderColor: COLORS.border,
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                  }}
                >
                  {heading}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {paginatedTowers.map((tower) => (
              <TableRow key={tower.id} hover>
                <TableCell sx={{ borderColor: COLORS.border }}>
                  <Typography
                    fontWeight={600}
                    sx={{
                      color: COLORS.accent,
                      cursor: "pointer",
                      "&:hover": {
                        textDecoration: "underline",
                      },
                    }}
                    onClick={() => navigate(`/towers/${tower.towerId}`)}
                  >
                    {tower.towerId}
                  </Typography>

                  <Typography
                    variant="caption"
                    sx={{ color: COLORS.secondary }}
                  >
                    {tower.towerName}
                  </Typography>
                </TableCell>

                <TableCell sx={{ color: COLORS.primary, borderColor: COLORS.border }}>
                  {tower.area}, {tower.city}
                </TableCell>

                <TableCell sx={{ color: COLORS.primary, borderColor: COLORS.border }}>
                  {tower.latency != null
                    ? `${tower.latency.toFixed(1)} ms`
                    : "N/A"}
                </TableCell>

                <TableCell sx={{ color: COLORS.primary, borderColor: COLORS.border }}>
                  {tower.packetLoss != null
                    ? `${tower.packetLoss.toFixed(2)}%`
                    : "N/A"}
                </TableCell>

                <TableCell sx={{ color: COLORS.primary, borderColor: COLORS.border }}>
                  {tower.cpuUsage != null
                    ? `${tower.cpuUsage.toFixed(1)}%`
                    : "N/A"}
                </TableCell>

                <TableCell sx={{ color: COLORS.primary, borderColor: COLORS.border }}>
                  {tower.outageProbability != null
                    ? `${(tower.outageProbability * 100).toFixed(1)}%`
                    : "N/A"}
                </TableCell>

                <TableCell sx={{ borderColor: COLORS.border }}>
                  <Chip
                    size="small"
                    label={tower.riskLevel || "N/A"}
                    sx={{
                      color: getStatusColor(
                        tower.riskLevel === "CRITICAL"
                          ? "CRITICAL"
                          : tower.riskLevel === "HIGH" ||
                              tower.riskLevel === "MEDIUM"
                            ? "WARNING"
                            : "HEALTHY"
                      ),
                      bgcolor: `${getStatusColor(
                        tower.riskLevel === "CRITICAL"
                          ? "CRITICAL"
                          : tower.riskLevel === "HIGH" ||
                              tower.riskLevel === "MEDIUM"
                            ? "WARNING"
                            : "HEALTHY"
                      )}20`,
                    }}
                  />
                </TableCell>

                <TableCell sx={{ borderColor: COLORS.border }}>
                  <Chip
                    size="small"
                    label={tower.status}
                    sx={{
                      color: getStatusColor(tower.status),
                      bgcolor: `${getStatusColor(tower.status)}20`,
                      fontWeight: 600,
                    }}
                  />
                </TableCell>
              </TableRow>
            ))}

            {paginatedTowers.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={8}
                  align="center"
                  sx={{ color: COLORS.secondary, py: 5 }}
                >
                  No towers found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        <TablePagination
          component="div"
          count={filteredTowers.length}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(Number(e.target.value));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 20]}
          sx={{
            color: COLORS.secondary,
            borderTop: `1px solid ${COLORS.border}`,
            ".MuiTablePagination-selectIcon": {
              color: COLORS.secondary,
            },
          }}
        />
      </TableContainer>
    </Box>
  );
}

export default Towers;
