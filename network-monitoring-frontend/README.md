# NetPulse AI – Frontend

## AI-Powered Network Monitoring, Outage Prediction & Intelligent Incident Reporting System

The NetPulse AI frontend is a real-time network monitoring dashboard built using React.js and Material UI. It provides a centralized interface to monitor network towers, visualize network performance, track outage predictions, manage alerts and incidents, and view AI-generated technical incident reports.

The frontend communicates with the Spring Boot backend through REST APIs using Axios and automatically refreshes monitoring data at regular intervals.

---

## 1. Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend library |
| Vite | Development server and build tool |
| JavaScript | Application development |
| Material UI (MUI) | UI components and styling |
| MUI Icons | Interface icons |
| React Router DOM | Client-side routing |
| Axios | REST API communication |
| Recharts | Network monitoring charts |
| React Markdown | Rendering AI-generated reports |
| CSS | Custom styling and responsive layouts |

---

## 2. Frontend Features

### Dashboard

Provides an overall view of the network monitoring system.

Features:
- Total network towers overview.
- Active alerts and open incidents.
- Network health statistics.
- Average network performance metrics.
- Network performance charts.
- System health indicators.
- Recent alerts and incidents.
- Automatic data refresh every 5 seconds.

### Towers Management

Displays the available network towers and their current monitoring status.

Features:
- View all network towers.
- Search towers.
- Filter towers by city.
- Filter by risk level and operational status.
- View tower health indicators.
- Display latest network metrics.
- Navigate to individual tower details.

### Tower Details

Provides detailed monitoring information for an individual network tower.

Features:
- Tower identification and location details.
- Latest network metrics.
- Latency monitoring.
- Packet loss monitoring.
- CPU usage monitoring.
- Memory usage and temperature.
- Jitter and throughput.
- ML-based outage probability.
- Risk-level indicators.
- Historical network metric charts.
- Historical outage prediction charts.
- Time-range filtering:
  - Last 1 hour
  - Last 6 hours
  - Last 24 hours
  - Last 7 days
  - All Time
- Automatic refresh every 5 seconds.

### Alerts Management

Provides centralized alert monitoring and management.

Features:
- View generated network alerts.
- Filter alerts by status.
- Search and inspect alerts.
- View tower-related alert information.
- Acknowledge active alerts.
- Resolve acknowledged alerts.
- Track alert timestamps and lifecycle status.

Alert lifecycle:

`ACTIVE → ACKNOWLEDGED → RESOLVED`

### Incidents Management

Provides an overview of network incidents created from related alerts.

Features:
- View all incidents.
- Search incidents.
- Filter by status and priority.
- View incident numbers and tower information.
- Track incident creation and resolution timestamps.
- Navigate to individual incident details.
- Update incident status.

Incident lifecycle:

`OPEN → INVESTIGATING → RESOLVED`

### Incident Details

Provides detailed information about an individual network incident.

Features:
- Incident identification.
- Associated tower information.
- Incident priority and status.
- Incident timestamps.
- Related alerts.
- Alert lifecycle information.
- Incident status management.
- Generated incident reports.

### AI-Generated Reports

Displays technical incident reports generated using Google Gemini.

Features:
- View all generated reports.
- Total reports statistics.
- Unique incidents statistics.
- Latest generated report information.
- Search by incident number or report ID.
- Filter reports by AI model.
- Paginated report listing.
- View complete generated reports.
- Markdown-formatted report rendering.

Each report contains:

1. Executive Summary
2. Root Cause Analysis
3. Business Impact
4. Recommended Actions

Multiple reports can be generated for the same incident, and each report is displayed independently.

---

## 3. Frontend Architecture

The frontend follows a component-based architecture.

```text
network-monitoring-frontend/
│
├── public/
│
├── src/
│   │
│   ├── assets/
│   │
│   ├── components/
│   │   └── layout/
│   │       ├── Sidebar.jsx
│   │       └── Topbar.jsx
│   │
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Towers.jsx
│   │   ├── TowerDetails.jsx
│   │   ├── Alerts.jsx
│   │   ├── Incidents.jsx
│   │   ├── IncidentDetails.jsx
│   │   └── Reports.jsx
│   │
│   ├── services/
│   │   └── api.js
│   │
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
│
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

### Architectural Responsibilities

**components/layout/**
- Contains reusable application layout components.
- Sidebar provides navigation between application pages.
- Topbar provides the application header.

**pages/**
- Contains individual application pages.
- Each page manages its respective UI and data presentation.
- Pages communicate with backend APIs through the service layer.

**services/api.js**
- Centralized Axios configuration.
- Defines reusable API functions.
- Handles communication with the Spring Boot backend.

**App.jsx**
- Configures application routing.
- Integrates Sidebar and Topbar.
- Defines routes for all application pages.

**index.css and App.css**
- Define global styling.
- Maintain the application's dark theme and responsive layout.

---

## 4. Application Routing

React Router DOM is used for client-side navigation.

| Route | Component | Description |
|---|---|---|
| `/` | Navigate | Redirects to Dashboard |
| `/dashboard` | Dashboard | Network overview |
| `/towers` | Towers | Tower management |
| `/towers/:towerId` | TowerDetails | Individual tower monitoring |
| `/alerts` | Alerts | Alert management |
| `/incidents` | Incidents | Incident management |
| `/incidents/:incidentId` | IncidentDetails | Individual incident details |
| `/reports` | Reports | AI-generated reports |

---

## 5. Backend API Integration

The frontend uses Axios to communicate with the Spring Boot backend.

**Backend base URL:**

`http://localhost:8080/api/v1`

The Axios instance is configured centrally in:

`src/services/api.js`

### Tower APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/towers` | Retrieve all towers |
| GET | `/towers/active` | Retrieve active towers |
| GET | `/towers/{towerId}` | Retrieve tower details |
| GET | `/towers/city/{city}` | Retrieve towers by city |

### Network Metrics APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/metrics/tower/{towerId}` | Retrieve historical tower metrics |

### Prediction APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/predictions` | Retrieve outage predictions |
| GET | `/predictions/tower/{towerId}/history` | Retrieve historical predictions |

### Alert APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/alerts` | Retrieve all alerts |
| GET | `/alerts/tower/{towerId}` | Retrieve tower alerts |
| GET | `/alerts/status/{status}` | Retrieve alerts by status |
| GET | `/alerts/incident/{incidentId}` | Retrieve incident alerts |
| PATCH | `/alerts/{id}/acknowledge` | Acknowledge an alert |
| PATCH | `/alerts/{id}/resolve` | Resolve an alert |

### Incident APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/incidents` | Retrieve all incidents |
| GET | `/incidents/{id}` | Retrieve incident details |
| GET | `/incidents/tower/{towerId}` | Retrieve tower incidents |
| GET | `/incidents/status/{status}` | Retrieve incidents by status |
| PATCH | `/incidents/{id}/status` | Update incident status |

### Report APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/reports` | Retrieve all generated reports |
| GET | `/reports/incident/{incidentId}` | Retrieve reports for an incident |
| POST | `/reports/generate/{incidentId}` | Generate an AI incident report |

---

## 6. Real-Time Data Refresh

The application uses REST API polling to refresh monitoring information.

- Dashboard monitoring data refreshes every 5 seconds.
- Tower listing refreshes every 5 seconds.
- Tower details and historical charts refresh every 5 seconds.

The frontend retrieves updated information from the backend and refreshes the displayed data.

**Communication approach:** REST APIs with periodic polling.

WebSockets and Server-Sent Events are not used.

---

## 7. UI Theme and Design

NetPulse AI uses a dark monitoring-dashboard design.

### Color Palette

| UI Element | Color |
|---|---|
| Main Background | `#080D18` |
| Sidebar | `#0B1220` |
| Card Background | `#111B2E` |
| Borders | `#233047` |
| Primary Text | `#F1F5F9` |
| Secondary Text | `#94A3B8` |
| Accent | `#38BDF8` |
| Healthy | `#22C55E` |
| Warning | `#F59E0B` |
| Critical | `#EF4444` |

### Design Features

- Dark-themed monitoring interface.
- Reusable Material UI components.
- Responsive layouts.
- Interactive charts.
- Search and filtering.
- Data tables and pagination.
- Status and risk-level indicators.
- Modal-based report viewing.

---

## 8. Installation and Setup

### Prerequisites

Install the following:

- Node.js
- npm
- Git (optional)

### Step 1: Clone the Repository

```bash
git clone <your-repository-url>
```

### Step 2: Navigate to the Frontend Directory

```bash
cd network-monitoring-frontend
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Start the Development Server

```bash
npm run dev
```

### Step 5: Open the Application

By default, Vite serves the application at:

`http://localhost:5173`

Ensure the Spring Boot backend is running on port `8080`.

---

## 9. Application Communication Flow

```text
          React Frontend
                |
                |
        Axios API Service
                |
                |
       Spring Boot Backend
                |
        REST API Responses
                |
                |
       React State Updates
                |
                |
       Dashboard Components
                |
        Charts / Tables / UI
```

The frontend does not directly communicate with the Python ML service or Google Gemini API. These integrations are handled by the Spring Boot backend.

---

## 10. Important Implementation Notes

- Backend APIs are centralized in `services/api.js`.
- JPA entities are not directly consumed by the frontend.
- The frontend uses backend response data and DTO structures.
- Outage probability is received as a fractional value between 0 and 1 and multiplied by 100 for percentage display.
- Historical charts use recorded timestamps.
- Report content is rendered using React Markdown.
- The Gemini API key is maintained on the backend and is never exposed to the frontend.
- The application uses REST polling rather than WebSockets or SSE.

---

## 11. Project Status

The following frontend pages have been implemented:

- [x] Dashboard
- [x] Towers Management
- [x] Tower Details
- [x] Alerts Management
- [x] Incidents Management
- [x] Incident Details
- [x] AI-Generated Reports
- [x] Sidebar Navigation
- [x] React Router Configuration
- [x] Axios API Integration
- [x] Dark Theme
- [x] Historical Charts
- [x] Report Viewer

**Next Phase:** End-to-end integration testing, UI refinement, error handling verification, and final application validation.

---

## 12. Conclusion

The NetPulse AI frontend provides a centralized and interactive interface for monitoring network infrastructure and managing network incidents.

By integrating React.js, Material UI, Recharts, Axios, and React Router with the Spring Boot backend, the application enables network operators to monitor tower performance, identify potential outages, manage alerts and incidents, and access AI-generated technical reports through a unified dashboard.
