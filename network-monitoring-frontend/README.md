<div align="center">

# NetPulse AI · Frontend

### One dashboard for tower health and operational follow-up

React interface for network telemetry, Random Forest predictions, trend context, alerts, incidents, and AI-assisted reports.

</div>

---

## What the UI provides

| Screen | Purpose |
|---|---|
| **Dashboard** | Fleet overview, monitoring health, recent alerts, and incidents |
| **Towers** | Search and filter the tower fleet; inspect latest readings |
| **Tower Details** | Review metrics, prediction history, 15-minute/1-hour trends, estimates, anomaly status, and historical incident context |
| **Alerts** | Inspect, acknowledge, and resolve alerts |
| **Incidents** | Review incidents and manage their status |
| **Incident Details** | Inspect associated alerts and request an incident report |
| **Reports** | Find and read saved Gemini-generated reports |

Trend analysis is integrated into the existing **Tower Details** screen. There is no separate trend website or frontend route. Current metrics and prediction history are refreshed periodically; the trend analysis panel refreshes on its own interval.

### Understand what you see

- The **Random Forest** model supplies the outage probability and risk level.
- Trend directions and 15-minute estimates describe metric behavior; they are not outage probabilities.
- Isolation Forest flags unusual readings. A backend anomaly alert requires at least **two of the latest three readings** to be flagged.
- Anomaly alerts do not automatically create incidents, and trend/anomaly signals do not change the Random Forest probability.
- A 15-minute trend window and approximately one hour of context require telemetry to have been collected for those durations. Early data may be insufficient.

## Technology

- React 19 and JavaScript
- Vite
- Material UI and MUI Icons
- React Router
- Axios
- Recharts
- React Markdown

## Routes

| Route | Screen |
|---|---|
| `/` | Redirects to `/dashboard` |
| `/dashboard` | Fleet dashboard |
| `/towers` | Tower list |
| `/towers/:towerId` | Tower details and trend panel |
| `/alerts` | Alert management |
| `/incidents` | Incident list |
| `/incidents/:incidentId` | Incident details |
| `/reports` | Saved reports |

## Run locally

### Prerequisites

- Node.js and npm
- Spring Boot backend running at `http://localhost:8080`

From the repository root:

```powershell
cd .\network-monitoring-frontend
npm ci
npm run dev
```

Open <http://localhost:5173>. To create a production build:

```powershell
npm run build
```

The frontend Axios client uses `http://localhost:8080/api/v1` as its backend base URL. Python services are called by Spring Boot and are not contacted directly by the browser.

## API integration

API calls are centralized in `src/services/api.js`. The UI uses backend REST endpoints for towers, metrics, prediction history, trend analysis, alerts, incidents, and reports.

| Method | Backend endpoint | Used for |
|---|---|---|
| `GET` | `/towers` | Tower list |
| `GET` | `/towers/active` | Active towers |
| `GET` | `/towers/{towerId}` | Tower details |
| `GET` | `/towers/{towerId}/trend-analysis` | Trends, anomaly status, estimates, and historical matches |
| `GET` | `/metrics/tower/{towerId}` | Metric history |
| `GET` | `/predictions/tower/{towerId}/history` | Prediction history |
| `GET` | `/alerts` | Alerts |
| `PATCH` | `/alerts/{id}/acknowledge` | Acknowledge an alert |
| `PATCH` | `/alerts/{id}/resolve` | Resolve an alert |
| `GET` | `/incidents` | Incidents |
| `PATCH` | `/incidents/{incidentId}/status` | Change incident status |
| `GET` | `/reports` | Saved reports |
| `POST` | `/reports/generate/{incidentId}` | Request a report |

All endpoints above are relative to `http://localhost:8080/api/v1`.

## Source layout

```text
src/
├── components/layout/   # Shared navigation and application shell
├── pages/               # Dashboard, towers, alerts, incidents, reports
├── services/api.js      # Shared Axios client and API functions
├── App.jsx              # Route configuration
├── App.css
└── index.css
```

## Troubleshooting

| Symptom | Check |
|---|---|
| Browser cannot load data | Start the backend and verify `http://localhost:8080` is reachable |
| API calls fail in the browser | Check the backend base URL, CORS configuration, and browser network console |
| Trend panel has little/no data | Keep telemetry running; trend windows need time-spaced historical readings |
| Report generation fails | Check backend logs and its Gemini API key; the browser never calls Gemini directly |
| Port 5173 is occupied | Stop the other development server or use the Vite command-line `--port` option |

## Related guides

- [Project overview and local setup](../README.md)
- [Spring Boot backend](../network-monitoring-backend/README.md)
- [Random Forest ML service](../ml-service/README.md)
- [Trend-analysis service](../trend-analysis-service/README.md)
