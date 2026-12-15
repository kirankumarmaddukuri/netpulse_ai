import { getAlerts, getIncidents } from "./api";

async function testBackendConnection() {
  try {
    const alerts = await getAlerts();
    const incidents = await getIncidents();

    console.log("First alert:", alerts[0]);
    console.log("First incident:", incidents[0]);

  } catch (error) {
    console.error("Backend connection failed:", error);
  }
}

testBackendConnection();