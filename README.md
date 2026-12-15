# NetPulse AI
## AI-Powered Network Monitoring, Outage Prediction & Intelligent Incident Reporting System

NetPulse AI is an intelligent network monitoring platform designed to monitor network infrastructure, predict potential network outages, generate real-time alerts, manage incidents, and produce AI-powered incident reports.

The system combines a Java Spring Boot backend, a Python-based Machine Learning service, and a React frontend to provide centralized network visibility and proactive outage management.

It continuously collects network performance metrics, uses a trained Random Forest model to estimate outage probability, evaluates operational thresholds, and automatically creates alerts and incidents when network conditions require attention.

The platform also integrates Google's Gemini API to generate structured incident reports containing executive summaries, root cause analysis, business impact, and recommended actions.

---

# 1. Project Overview

### Key Features

- Real-time network metric simulation and monitoring.
- Centralized monitoring of multiple network towers.
- Machine-learning-based outage prediction.
- Random Forest model for outage probability estimation.
- Automated threshold-based alert generation.
- Incident creation and lifecycle management.
- Alert acknowledgement and resolution.
- Incident status tracking.
- AI-powered incident report generation using Gemini.
- Historical network metric visualization.
- Historical outage prediction analysis.
- Interactive dashboard with charts and monitoring statistics.
- Tower-wise network health monitoring.
- REST API communication between frontend, backend, and ML service.

### Project Objectives

1. Monitor network performance across multiple towers.
2. Identify abnormal network conditions.
3. Predict potential network outages before they occur.
4. Generate alerts based on network conditions and prediction results.
5. Group related alerts into incidents.
6. Track incident investigation and resolution.
7. Generate AI-assisted reports to support operational decision-making.

---

# 2. Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| UI Framework | Material UI |
| Charts | Recharts |
| HTTP Client | Axios |
| Routing | React Router |
| Report Rendering | React Markdown |
| Backend | Java 21, Spring Boot |
| Backend Architecture | REST APIs, Layered Architecture |
| ORM | Spring Data JPA, Hibernate |
| Database | PostgreSQL 17 |
| Machine Learning | Python, Scikit-learn |
| ML Algorithm | Random Forest |
| ML API | FastAPI |
| ML Server | Uvicorn |
| AI Integration | Google Gemini API |
| Build Tool | Maven |
| Development Tools | IntelliJ IDEA, VS Code, Postman |

---

# 3. System Architecture

NetPulse AI follows a three-component architecture.

```text
                  NETPULSE AI
                       |
       +---------------+---------------+
       |               |               |
       v               v               v
   FRONTEND         BACKEND          ML SERVICE
   React.js        Spring Boot       Python
   Vite            Java 21           FastAPI
   Material UI     REST APIs         Scikit-learn
   Recharts        Hibernate         Random Forest
       |               |               |
       |               |               |
       +------ REST ---+--- REST ------+
                       |
                       v
                  PostgreSQL
                       |
                       v
                Persistent Storage

                       |
                       v
                  Gemini API
                       |
                       v
              AI Incident Reports
```

### Component Responsibilities

**Frontend: React.js**

- Displays network monitoring information.
- Provides dashboard visualizations.
- Displays tower health and network metrics.
- Manages alerts and incidents.
- Displays historical predictions.
- Provides incident report generation and viewing.

**Backend: Spring Boot**

- Manages application business logic.
- Simulates and stores network metrics.
- Communicates with the ML service.
- Stores outage predictions.
- Evaluates alert rules.
- Creates and manages incidents.
- Integrates with Gemini.
- Exposes REST APIs to the frontend.

**Machine Learning Service: Python + FastAPI**

- Receives network metrics from Spring Boot.
- Validates prediction requests.
- Prepares model input features.
- Loads the trained Random Forest model.
- Performs outage prediction.
- Returns outage probability and risk information.

**Database: PostgreSQL**

- Stores tower information.
- Stores network metrics.
- Stores outage predictions.
- Stores alerts and incidents.
- Stores generated incident reports.
- Stores incident actions.

---

# 4. Complete System Workflow

The platform follows an automated monitoring and prediction workflow.

```text
1. Application Starts
         |
         v
2. Tower Fleet Initialization
         |
         v
3. Network Simulator Generates Metrics
         |
         v
4. MetricService Saves Metrics
         |
         v
5. PredictionService
         |
         v
6. MLServiceClient
         |
         v
7. Python FastAPI Service
         |
         v
8. Random Forest Model Prediction
         |
         v
9. Return Outage Probability
         |
         v
10. Save OutagePrediction
         |
         v
11. RuleEngine Evaluates Thresholds
         |
         v
12. AlertService Creates Alerts
         |
         v
13. IncidentService Groups Related Alerts
         |
         v
14. PostgreSQL Stores Monitoring Data
         |
         v
15. React Dashboard Displays Updates
         |
         v
16. Gemini Generates Incident Report
         |
         v
17. ReportService Saves Generated Report
```

### Monitoring Execution

The Spring Boot scheduler triggers the monitoring workflow every 5 seconds.

During each cycle:

1. Network metrics are generated for the monitored towers.
2. Metrics are saved in PostgreSQL.
3. Prediction requests are sent to the ML service.
4. Prediction results are stored.
5. Alert rules are evaluated.
6. New alerts are created when configured conditions are satisfied.
7. Related alerts are associated with incidents.

The React frontend polls the backend APIs every 5 seconds to refresh monitoring information.

**Communication mechanism:** REST APIs with periodic polling. The current implementation does not use WebSockets or Server-Sent Events.

Gemini report generation is performed on demand, not during every monitoring cycle.

---

# 5. Network Monitoring Metrics

The system collects the following network performance metrics:

| Metric | Description |
|---|---|
| Latency | Time taken for network communication |
| Jitter | Variation in packet delay |
| Packet Loss | Percentage of packets lost |
| Throughput | Network data transfer rate |
| CPU Usage | Processor utilization |
| Memory Usage | Memory utilization |
| Temperature | Network equipment temperature |
| Alarm Count | Number of recorded network alarms |

These metrics are associated with individual network towers and stored with timestamps for historical analysis.

---

# 6. Machine Learning and Outage Prediction

### Machine Learning Algorithm

The system uses a trained Random Forest model implemented using Scikit-learn.

Random Forest is an ensemble learning algorithm that combines multiple decision trees to produce predictions.

The model analyzes network performance features and estimates the probability of a potential network outage.

### Prediction Workflow

1. Spring Boot prepares network metric features.
2. The backend sends a prediction request to FastAPI.
3. FastAPI validates the request.
4. The trained Random Forest model performs inference.
5. The ML service returns the prediction result.
6. Spring Boot stores the prediction in PostgreSQL.

### Prediction Information

| Field | Description |
|---|---|
| Outage Probability | Estimated probability of network outage |
| Risk Level | Model-assigned risk classification |
| Model Version | Version of the deployed ML model |
| Predicted At | Prediction timestamp |

Outage probability is represented as a fractional value between 0 and 1 in the backend.

For example:

- `0.15` = 15%
- `0.45` = 45%
- `0.80` = 80%

The frontend converts this value into a percentage for display.

### ML Service Technology

- Python
- FastAPI
- Uvicorn
- Scikit-learn
- Random Forest
- Joblib / Pickle, depending on the saved model artifact

### Important Model Requirement

The feature names, ordering, units, data types, and preprocessing used during inference must match the model training pipeline.

The actual ML API endpoint, port, model filename, and request schema should be documented from the ML service source code.

---

# 7. Automated Alert Generation

The RuleEngine evaluates network conditions and determines whether an alert should be created.

### Configured Alert Thresholds

| Condition | Threshold |
|---|---|
| Outage Probability | Greater than 80% |
| Packet Loss | Greater than 5% |
| Latency | Greater than 200 ms |
| CPU Usage | Greater than 90% |

When a configured condition is satisfied, the system creates an alert.

### Alert Lifecycle

```text
ACTIVE
   |
   v
ACKNOWLEDGED
   |
   v
RESOLVED
```

**ACTIVE:** An alert has been generated and requires attention.

**ACKNOWLEDGED:** An operator has acknowledged the alert.

**RESOLVED:** The alert has been addressed.

The AlertService includes duplicate prevention for alerts with the same tower and message while an existing alert remains ACTIVE or ACKNOWLEDGED.

---

# 8. Incident Management

The Incident Management module groups related alerts and provides a centralized way to investigate and resolve network problems.

### Incident Creation

When an alert is generated, the IncidentService associates it with an appropriate incident for the affected tower.

The system avoids creating duplicate active incidents for the same tower.

### Incident Lifecycle

```text
OPEN
  |
  v
INVESTIGATING
  |
  v
RESOLVED
```

The incident status is updated as operators investigate and resolve the problem.

The backend validates status transitions and rejects invalid transitions.

### Incident Information

- Incident ID
- Incident Number
- Tower ID
- Tower Name
- Priority
- Status
- Opened At
- Resolved At
- Alert Count

When all associated alerts are resolved, the backend can automatically resolve the corresponding incident.

---

# 9. AI-Powered Incident Reporting

NetPulse AI integrates Google's Gemini API to generate structured incident reports.

The integration is implemented in the Spring Boot backend.

### Report Generation Workflow

```text
Incident Selected
       |
       v
Generate Report Request
       |
       v
GeminiService
       |
       v
Incident Context Prepared
       |
       v
Gemini API
       |
       v
AI-Generated Report
       |
       v
ReportService
       |
       v
PostgreSQL
       |
       v
React Reports Page
```

### Report Sections

Each generated report is structured into four major sections:

1. **Executive Summary**
   - Overview of the incident.
   - Important incident details.

2. **Root Cause Analysis**
   - Analysis of available network information.
   - Potential causes supported by the available data.

3. **Business Impact**
   - Potential impact of the incident.

4. **Recommended Actions**
   - Suggested actions for investigation and resolution.

### Technology

- Google Gemini API
- Spring Boot
- GeminiService
- GeminiClient
- ReportService
- PostgreSQL

### Important Implementation Details

- Gemini API credentials are maintained in the backend environment.
- API keys are never exposed to the React frontend.
- Reports are generated when requested by the user.
- Multiple reports can be generated and stored for the same incident.
- Report history is maintained in PostgreSQL.

---

# 10. Database Design

The application uses PostgreSQL for persistent data storage.

### Main Entities

| Entity | Responsibility |
|---|---|
| Tower | Stores network tower information |
| NetworkMetric | Stores tower performance metrics |
| OutagePrediction | Stores ML prediction results |
| Alert | Stores generated network alerts |
| Incident | Stores incident information |
| IncidentReport | Stores Gemini-generated reports |
| IncidentAction | Stores incident-related actions |

### Entity Relationships

```text
Tower
  |
  | 1 : Many
  |
NetworkMetric
  |
  | 1 : 1
  |
OutagePrediction


NetworkMetric
  |
  | 1 : Many
  |
Alert
  |
  | Many : 1
  |
Incident
  |
  | 1 : Many
  |
IncidentReport


Incident
  |
  | 1 : Many
  |
IncidentAction
```

### Important Relationships

- One Tower can have multiple NetworkMetric records.
- One NetworkMetric has one associated OutagePrediction.
- One NetworkMetric can be associated with multiple Alerts.
- One OutagePrediction can be associated with an Alert through the optional one-to-one relationship.
- One Incident can contain multiple Alerts.
- One Incident can have multiple IncidentReports.
- One Incident can have multiple IncidentActions.

The backend uses Spring Data JPA and Hibernate to manage these entity relationships.

---

# 11. Backend Architecture

### Backend Technologies

- Java 21
- Spring Boot 4.2.0
- Spring Data JPA
- Hibernate
- Maven
- PostgreSQL 17

### Backend Package Structure

```text
com.networkmonitor
│
├── NetworkMonitoringBackendApplication.java
│
├── metrics
│   ├── entity
│   ├── repository
│   ├── service
│   ├── controller
│   ├── dto
│   └── mapper
│
├── prediction
│   ├── entity
│   ├── repository
│   ├── service
│   ├── client
│   ├── dto
│   └── mapper
│
├── alert
│   ├── entity
│   ├── repository
│   ├── service
│   ├── controller
│   └── dto
│
├── incident
│   ├── entity
│   ├── repository
│   ├── service
│   ├── controller
│   └── dto
│
├── report
│   ├── entity
│   ├── repository
│   ├── service
│   ├── controller
│   └── dto
│
├── incidentaction
│   ├── entity
│   ├── repository
│   └── service
│
├── ruleengine
│
├── simulator
│
├── scheduler
│
├── monitoring
│
├── genai
│   ├── client
│   ├── service
│   └── dto
│
├── tower
│   ├── entity
│   ├── repository
│   ├── service
│   ├── controller
│   └── dto
│
└── common
    ├── config
    └── exception
```

### Architectural Responsibilities

The backend follows a layered architecture:

- **Entity:** Database representation.
- **Repository:** Database operations.
- **Service:** Business logic.
- **Controller:** REST API endpoints.
- **DTO:** API request and response objects.
- **Mapper:** Entity-to-DTO conversion.
- **Client:** Communication with external services.

The backend exposes DTOs instead of directly exposing JPA entities through REST APIs.

---

# 12. Frontend Architecture

### Frontend Technologies

- React.js
- Vite
- JavaScript
- Material UI
- React Router
- Axios
- Recharts
- React Markdown

### Frontend Pages

#### 1. Dashboard

Provides an overview of the complete network monitoring system.

Features:

- Total tower count.
- Network health overview.
- Active alerts.
- Open incidents.
- Average network metrics.
- Network monitoring charts.
- Recent alerts.
- Recent incidents.
- System health information.

#### 2. Towers

Displays all monitored network towers.

Features:

- Tower listing.
- Tower ID and name.
- City and area.
- Tower activity status.
- Network risk level.
- Search functionality.
- City filtering.
- Risk and health filtering.
- Pagination.
- Navigation to tower details.

#### 3. Tower Details

Displays detailed monitoring information for an individual tower.

Features:

- Latest network metrics.
- Latency.
- Packet loss.
- CPU usage.
- Memory usage.
- Jitter.
- Throughput.
- Temperature.
- Outage probability.
- Risk classification.
- Historical network charts.
- Historical prediction analysis.
- Time-range filtering.

#### 4. Alerts

Displays generated network alerts.

Features:

- Alert listing.
- Alert status.
- Tower information.
- Alert acknowledgement.
- Alert resolution.
- Incident association.
- Alert filtering.

#### 5. Incidents

Displays and manages network incidents.

Features:

- Incident listing.
- Incident number.
- Tower information.
- Incident priority.
- Incident status.
- Alert count.
- Search and filtering.
- Pagination.
- Incident status updates.
- Navigation to incident details.

#### 6. Incident Details

Displays detailed information about a selected incident.

Features:

- Incident information.
- Associated alerts.
- Alert lifecycle management.
- Incident status management.
- Report generation.
- Generated report history.

#### 7. Reports

Provides access to AI-generated incident reports.

Features:

- Total report count.
- Unique incident count.
- Latest report information.
- Search by incident number or report ID.
- Model filtering.
- Pagination.
- View report functionality.
- Markdown-formatted report content.

### Frontend Directory Structure

```text
network-monitoring-frontend/
│
├── public/
│
├── src/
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
├── package.json
└── README.md
```

### Frontend Routes

| Route | Page |
|---|---|
| `/` | Redirects to Dashboard |
| `/dashboard` | Dashboard |
| `/towers` | Towers |
| `/towers/:towerId` | Tower Details |
| `/alerts` | Alerts |
| `/incidents` | Incidents |
| `/incidents/:incidentId` | Incident Details |
| `/reports` | Reports |

### UI Theme

The application uses a dark monitoring dashboard theme.

| Element | Color |
|---|---|
| Main Background | `#080D18` |
| Sidebar | `#0B1220` |
| Cards | `#111B2E` |
| Borders | `#233047` |
| Primary Text | `#F1F5F9` |
| Secondary Text | `#94A3B8` |
| Accent | `#38BDF8` |
| Healthy | `#22C55E` |
| Warning | `#F59E0B` |
| Critical | `#EF4444` |

---

# 13. REST API Reference

The Spring Boot backend exposes REST APIs under:

```text
http://localhost:8080/api/v1
```

## Tower APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/towers` | Retrieve all towers |
| GET | `/towers/active` | Retrieve active towers |
| GET | `/towers/{towerId}` | Retrieve a specific tower |
| GET | `/towers/city/{city}` | Retrieve towers by city |

## Metric APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/metrics` | Retrieve all metrics |
| GET | `/metrics/tower/{towerId}` | Retrieve historical metrics for a tower |
| POST | `/metrics` | Save a network metric |

## Prediction APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/predictions` | Retrieve all predictions |
| GET | `/predictions/tower/{towerId}/history` | Retrieve historical predictions for a tower |

## Alert APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/alerts` | Retrieve all alerts |
| GET | `/alerts/tower/{towerId}` | Retrieve alerts by tower |
| GET | `/alerts/status/{status}` | Retrieve alerts by status |
| GET | `/alerts/incident/{incidentId}` | Retrieve alerts by incident |
| PATCH | `/alerts/{id}/acknowledge` | Acknowledge an alert |
| PATCH | `/alerts/{id}/resolve` | Resolve an alert |

## Incident APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/incidents` | Retrieve all incidents |
| GET | `/incidents/{id}` | Retrieve an incident |
| GET | `/incidents/tower/{towerId}` | Retrieve incidents by tower |
| GET | `/incidents/status/{status}` | Retrieve incidents by status |
| PATCH | `/incidents/{id}/status` | Update incident status |

## Report APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/reports/generate/{incidentId}` | Generate an AI incident report |
| GET | `/reports` | Retrieve all generated reports |
| GET | `/reports/incident/{incidentId}` | Retrieve reports for an incident |

The Python ML service exposes a separate prediction endpoint. Its exact URL, request schema, and port are defined by the ML service implementation.

---

# 14. Application Configuration

## PostgreSQL Configuration

Create a PostgreSQL database:

```sql
CREATE DATABASE network_monitoring_db;
```

Configure the backend `application.properties`:

```properties
spring.application.name=network-monitoring-backend

spring.datasource.url=jdbc:postgresql://localhost:5432/network_monitoring_db
spring.datasource.username=postgres
spring.datasource.password=${DB_PASSWORD}

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
spring.jpa.open-in-view=false

server.port=8080

gemini.api.key=${GEMINI_API_KEY}
gemini.api.base-url=https://generativelanguage.googleapis.com
gemini.api.model=gemini-3.5-flash-lite
```

Set `DB_PASSWORD` in the environment instead of storing the password in this
file. In the current PowerShell terminal:

```powershell
$env:DB_PASSWORD = "YOUR_POSTGRES_PASSWORD"
```

## Gemini API Configuration

The Gemini API key must be configured as an environment variable.

Windows Command Prompt:

```cmd
set GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

IntelliJ IDEA:

1. Open Run Configurations.
2. Select the Spring Boot application.
3. Open Environment Variables.
4. Add `GEMINI_API_KEY`.
5. Apply and run the application.

Never commit API keys or secrets to GitHub.

---

# 15. Local Development Setup

The following instructions describe how to run the three components locally.

## Prerequisites

Install:

- Java 21
- Maven
- PostgreSQL 17
- Python
- Node.js and npm
- Git
- IntelliJ IDEA or VS Code

Obtain the project repositories and the trained ML model artifact.

## Step 1: Start PostgreSQL

Start the PostgreSQL server and ensure that the database `network_monitoring_db` exists.

Verify that the backend database credentials are correct.

## Step 2: Start the ML Service

Navigate to the ML service directory:

```cmd
cd <ML_SERVICE_DIRECTORY>
```

Create the virtual environment:

```cmd
python -m venv .venv
```

Activate it:

```cmd
.venv\Scripts\activate
```

Install dependencies:

```cmd
pip install -r requirements.txt
```

Start FastAPI using the actual module name, application variable, and configured port:

```cmd
uvicorn <MODULE_NAME>:<APP_VARIABLE> --host 127.0.0.1 --port <ML_SERVICE_PORT>
```

Verify the service using its configured health or prediction endpoint.

## Step 3: Start the Spring Boot Backend

Navigate to the backend directory:

```cmd
cd <BACKEND_DIRECTORY>
```

Configure PostgreSQL and Gemini environment variables.

Run the application:

```cmd
mvn spring-boot:run
```

The backend runs on:

```text
http://localhost:8080
```

## Step 4: Start the React Frontend

Open another terminal:

```cmd
cd <FRONTEND_DIRECTORY>
```

Install dependencies:

```cmd
npm install
```

Start the development server:

```cmd
npm run dev
```

The frontend runs on:

```text
http://localhost:5173
```

Open the frontend URL in a browser to access NetPulse AI.

---

# 16. Communication Between Components

The system uses REST-based communication.

| From | To | Purpose |
|---|---|---|
| React Frontend | Spring Boot Backend | Retrieve monitoring data and manage alerts/incidents |
| Spring Boot Backend | Python FastAPI | Request outage predictions |
| Spring Boot Backend | Gemini API | Generate incident reports |
| Spring Boot Backend | PostgreSQL | Persist application data |

### Data Refresh

- Backend monitoring scheduler: Every 5 seconds.
- Frontend data polling: Every 5 seconds.
- ML inference: Triggered by the backend monitoring workflow.
- Gemini report generation: Triggered on demand.

---

# 17. Error Handling and Troubleshooting

| Issue | Possible Solution |
|---|---|
| Backend cannot connect to PostgreSQL | Verify database status, URL, username, and password. |
| ML service unavailable | Start FastAPI and verify the backend ML service URL. |
| Model file not found | Verify the model artifact path and filename. |
| Prediction request fails | Check request field names, data types, and feature order. |
| Gemini API error | Verify the API key, model configuration, and API availability. |
| Frontend API error | Verify that Spring Boot is running on port 8080. |
| CORS error | Verify the configured frontend origin. |
| React dependency error | Verify Node.js version and run `npm install`. |
| Database relationship error | Verify entity mappings and foreign-key constraints. |
| Incorrect outage probability display | Verify the fractional-to-percentage conversion. |

---

# 18. Important Development Guidelines

- Keep backend business logic inside service classes.
- Use DTOs for API communication.
- Keep database operations inside repository classes.
- Maintain consistent entity relationships.
- Keep the ML training and inference pipelines synchronized.
- Do not expose the Gemini API key in the frontend.
- Keep model artifacts and dependencies version-controlled or documented appropriately.
- Avoid generating duplicate active alerts.
- Validate incident status transitions.
- Maintain report history for each incident.
- Use REST APIs and polling for the current monitoring implementation.
- Ensure the backend, frontend, and ML service use matching API contracts.

---

# 19. Project Status

The following modules have been implemented and tested during development:

| Module | Status |
|---|---|
| Spring Boot Backend | Implemented |
| PostgreSQL Integration | Implemented |
| Tower Management | Implemented |
| Network Metric Simulation | Implemented |
| ML Prediction Integration | Implemented |
| Random Forest Inference | Integrated |
| Alert Management | Implemented |
| Incident Management | Implemented |
| Gemini Integration | Implemented |
| Incident Report History | Implemented |
| React Dashboard | Implemented |
| Towers Page | Implemented |
| Tower Details Page | Implemented |
| Alerts Page | Implemented |
| Incidents Page | Implemented |
| Incident Details Page | Implemented |
| Reports Page | Implemented |
| Historical Charts | Implemented |
| REST API Integration | Implemented |

---

# 20. Future Enhancements

Potential future improvements include:

- Integration with real network monitoring infrastructure.
- Authentication and role-based access control.
- Advanced network anomaly detection.
- More advanced outage forecasting models.
- Model performance monitoring and retraining.
- Automated incident prioritization.
- Incident assignment and operator management.
- Network topology visualization.
- Exportable incident reports.
- Deployment using Docker.
- Cloud-based deployment.
- Automated testing and CI/CD pipelines.

These are potential enhancements and are not claimed as currently implemented.

---

# 21. Conclusion

NetPulse AI combines network monitoring, machine learning, backend automation, and generative AI to create an intelligent network operations platform.

The Spring Boot backend coordinates monitoring, prediction, alert generation, incident management, and data persistence.

The Python FastAPI service provides machine-learning inference using a trained Random Forest model.

The React frontend provides an interactive interface for monitoring network towers, analyzing historical metrics, managing alerts and incidents, and viewing AI-generated reports.

By bringing these technologies together, NetPulse AI aims to support proactive network monitoring, early outage identification, and more efficient incident management.

---

**Project Name:** NetPulse AI

**Project Type:** AI-Powered Network Monitoring and Outage Prediction Platform

**Architecture:** React Frontend + Spring Boot Backend + Python ML Service + PostgreSQL

**AI Technologies:** Random Forest + Google Gemini API
