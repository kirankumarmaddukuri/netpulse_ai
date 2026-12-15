
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Sidebar from "./components/layout/Sidebar";
import Topbar from "./components/layout/Topbar";

import Dashboard from "./pages/Dashboard";
import Towers from "./pages/Towers";
import TowerDetails from "./pages/TowerDetails";
import Alerts from "./pages/Alerts";
import Incidents from "./pages/Incidents";
import IncidentDetails from "./pages/IncidentDetails";
import Reports from "./pages/Reports";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar />

        <div className="main-section">
          <Topbar />

          <main className="page-content">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />

              <Route path="/dashboard" element={<Dashboard />} />

              <Route path="/towers" element={<Towers />} />
              <Route path="/towers/:towerId" element={<TowerDetails />} />

              <Route path="/alerts" element={<Alerts />} />

              <Route path="/incidents" element={<Incidents />} />
              <Route path="/incidents/:incidentId" element={<IncidentDetails />} />

              <Route path="/reports" element={<Reports />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
