
import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Pagination,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import SearchIcon from "@mui/icons-material/Search";
import FormattedReport from "../components/FormattedReport";
import { getAllReports } from "../services/api";

const PAGE_SIZE = 8;

const formatDate = (date) => {
  if (!date) return "N/A";
  return new Date(date).toLocaleString();
};

function StatCard({ title, value, subtitle }) {
  return (
    <Card
      sx={{
        bgcolor: "#111B2E",
        border: "1px solid #233047",
        borderRadius: 3,
      }}
    >
      <CardContent>
        <Typography variant="body2" sx={{ color: "#94A3B8" }}>
          {title}
        </Typography>
        <Typography
          variant="h4"
          fontWeight={700}
          sx={{ color: "#F1F5F9", mt: 1 }}
        >
          {value}
        </Typography>
        <Typography variant="caption" sx={{ color: "#94A3B8" }}>
          {subtitle}
        </Typography>
      </CardContent>
    </Card>
  );
}

export default function Reports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [modelFilter, setModelFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [selectedReport, setSelectedReport] = useState(null);

  const fetchReports = async () => {
    try {
      setError("");
      const data = await getAllReports();
      setReports(data);
    } catch (err) {
      setError("Unable to load reports. Please check the backend connection.");
      console.error("Reports API error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const models = useMemo(
    () => [...new Set(reports.map((report) => report.modelName).filter(Boolean))],
    [reports]
  );

  const uniqueIncidents = new Set(reports.map((report) => report.incidentId)).size;

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const matchesSearch =
        report.incidentNumber?.toLowerCase().includes(search.toLowerCase()) ||
        String(report.id).includes(search);

      const matchesModel =
        modelFilter === "ALL" || report.modelName === modelFilter;

      return matchesSearch && matchesModel;
    });
  }, [reports, search, modelFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredReports.length / PAGE_SIZE));
  const paginatedReports = filteredReports.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  useEffect(() => {
    setPage(1);
  }, [search, modelFilter]);

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography
          variant="h4"
          fontWeight={700}
          sx={{ color: "#F1F5F9" }}
        >
          Incident Reports
        </Typography>
        <Typography sx={{ color: "#94A3B8", mt: 0.5 }}>
          AI-generated technical incident analysis and recommendations
        </Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <Box sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(3, 1fr)" },
            gap: 2,
            mb: 3
          }}>
            <StatCard title="Total Reports" value={reports.length} subtitle="Generated reports" />
            <StatCard title="Unique Incidents" value={uniqueIncidents} subtitle="Incidents with reports" />
            <StatCard
              title="Latest Report"
              value={reports.length ? `#${reports[0].id}` : "N/A"}
              subtitle={reports.length ? formatDate(reports[0].generatedAt) : "No reports yet"}
            />
          </Box>

          <Card sx={{ bgcolor: "#111B2E", border: "1px solid #233047", borderRadius: 3 }}>
            <CardContent>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                sx={{ mb: 3 }}
              >
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Search by incident number or report ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  InputProps={{
                    startAdornment: <SearchIcon sx={{ color: "#94A3B8", mr: 1 }} />
                  }}
                  sx={{
                    "& .MuiInputBase-root": { color: "#F1F5F9" },
                    "& .MuiOutlinedInput-notchedOutline": { borderColor: "#233047" }
                  }}
                />

                <TextField
                  select
                  size="small"
                  label="Model"
                  value={modelFilter}
                  onChange={(e) => setModelFilter(e.target.value)}
                  sx={{
                    minWidth: { sm: 220 },
                    "& .MuiInputBase-root": { color: "#F1F5F9" },
                    "& .MuiInputLabel-root": { color: "#94A3B8" },
                    "& .MuiOutlinedInput-notchedOutline": { borderColor: "#233047" }
                  }}
                >
                  <MenuItem value="ALL">All Models</MenuItem>
                  {models.map((model) => (
                    <MenuItem key={model} value={model}>{model}</MenuItem>
                  ))}
                </TextField>
              </Stack>

              {paginatedReports.length === 0 ? (
                <Typography
                  sx={{ color: "#94A3B8", textAlign: "center", py: 5 }}
                >
                  No reports found.
                </Typography>
              ) : (
                <Box sx={{ overflowX: "auto" }}>
                  <Box sx={{ minWidth: 700 }}>
                    <Box sx={{
                      display: "grid",
                      gridTemplateColumns: "0.6fr 1.5fr 1.5fr 1.5fr 1fr",
                      gap: 2,
                      px: 2,
                      py: 1.5,
                      borderBottom: "1px solid #233047"
                    }}>
                      {["ID", "Incident Number", "Generated At", "AI Model", "Action"].map((heading) => (
                        <Typography
                          key={heading}
                          fontWeight={600}
                          variant="caption"
                          sx={{ color: "#94A3B8" }}
                        >
                          {heading}
                        </Typography>
                      ))}
                    </Box>

                    {paginatedReports.map((report) => (
                      <Box
                        key={report.id}
                        sx={{
                          display: "grid",
                          gridTemplateColumns: "0.6fr 1.5fr 1.5fr 1.5fr 1fr",
                          gap: 2,
                          alignItems: "center",
                          px: 2,
                          py: 2,
                          borderBottom: "1px solid #233047",
                          "&:hover": { bgcolor: "#17243A" }
                        }}
                      >
                        <Typography sx={{ color: "#F1F5F9" }}>
                          #{report.id}
                        </Typography>
                        <Typography
                          fontWeight={600}
                          sx={{ color: "#38BDF8" }}
                        >
                          {report.incidentNumber}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{ color: "#94A3B8" }}
                        >
                          {formatDate(report.generatedAt)}
                        </Typography>
                        <Chip
                          label={report.modelName || "Unknown"}
                          size="small"
                          sx={{ color: "#38BDF8", bgcolor: "#0C3448", width: "fit-content" }}
                        />
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<DescriptionOutlinedIcon />}
                          onClick={() => setSelectedReport(report)}
                          sx={{ color: "#38BDF8", borderColor: "#38BDF8" }}
                        >
                          View
                        </Button>
                      </Box>
                    ))}
                  </Box>
                </Box>
              )}

              {filteredReports.length > PAGE_SIZE && (
                <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
                  <Pagination
                    count={totalPages}
                    page={page}
                    onChange={(_, value) => setPage(value)}
                    sx={{
                      "& .MuiPaginationItem-root": { color: "#F1F5F9" },
                      "& .Mui-selected": { bgcolor: "#0C4A6E" }
                    }}
                  />
                </Box>
              )}
            </CardContent>
          </Card>
        </>
      )}

      <Dialog
        open={Boolean(selectedReport)}
        onClose={() => setSelectedReport(null)}
        fullWidth
        maxWidth="md"
        slotProps={{
          paper: {
            sx: {
              bgcolor: "#111B2E",
              color: "#F1F5F9",
              border: "1px solid #233047",
              backgroundImage: "none",
            },
          },
        }}
      >
        {selectedReport && (
          <>
            <DialogTitle
              sx={{
                bgcolor: "#111B2E",
                borderBottom: "1px solid #233047",
              }}
            >
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography
                    variant="h6"
                    fontWeight={700}
                    sx={{ color: "#F1F5F9" }}
                  >
                    Incident Report #{selectedReport.id}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#94A3B8" }}>
                    {selectedReport.incidentNumber} · {formatDate(selectedReport.generatedAt)}
                  </Typography>
                </Box>
                <IconButton onClick={() => setSelectedReport(null)} sx={{ color: "#F1F5F9" }}>
                  <CloseIcon />
                </IconButton>
              </Stack>
            </DialogTitle>

            <DialogContent
              dividers
              sx={{
                bgcolor: "#111B2E",
                borderColor: "#233047",
                maxHeight: "70vh",
                p: { xs: 2, sm: 3 },
              }}
            >
              <FormattedReport content={selectedReport.generatedReport} />
            </DialogContent>
          </>
        )}
      </Dialog>
    </Box>
  );
}
