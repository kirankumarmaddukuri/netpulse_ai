
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
});

export const getAlerts = async () => {
  const response = await api.get("/alerts");
  return response.data;
};

export const getIncidents = async () => {
  const response = await api.get("/incidents");
  return response.data;
};

export const acknowledgeAlert = async (alertId) => {
  const response = await api.patch(`/alerts/${alertId}/acknowledge`);
  return response.data;
};

export const resolveAlert = async (alertId) => {
  const response = await api.patch(`/alerts/${alertId}/resolve`);
  return response.data;
};
export const getIncidentById = async (incidentId) =>
  (await api.get(`/incidents/${incidentId}`)).data;

export const getAlertsByIncidentId = async (incidentId) =>
  (await api.get(`/alerts/incident/${incidentId}`)).data;

export const updateIncidentStatus = async (incidentId, status) =>
  (
    await api.patch(`/incidents/${incidentId}/status`, null, {
      params: { status },
    })
  ).data;

export const getReportsByIncidentId = async (incidentId) =>
  (await api.get(`/reports/incident/${incidentId}`)).data;

export const generateIncidentReport = async (incidentId) =>
  (await api.post(`/reports/generate/${incidentId}`)).data;

export const getTowers = async () =>
  (await api.get("/towers")).data;

export const getActiveTowers = async () =>
  (await api.get("/towers/active")).data;

export const getTowerById = async (towerId) =>
  (await api.get(`/towers/${towerId}`)).data;

export const getTowerTrendAnalysis = async (towerId) =>
  (await api.get(`/towers/${towerId}/trend-analysis`)).data;

export const getTowersByCity = async (city) =>
  (await api.get(`/towers/city/${encodeURIComponent(city)}`)).data;

export const getMetricsByTower = async (towerId) =>
  (await api.get(`/metrics/tower/${towerId}`)).data;

export const getPredictionHistoryByTower = async (towerId) =>
  (await api.get(`/predictions/tower/${towerId}/history`)).data;
export const getAllReports = async () =>
  (await api.get("/reports")).data;

export default api;
