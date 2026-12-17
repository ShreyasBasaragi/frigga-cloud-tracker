# Frigga Pulse — Cloud Service & Incident Tracker

**Frigga Pulse** is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application for cloud engineering and SRE teams to track microservice health, manage operational statuses across environments, and coordinate incident response and resolution notes in one place.

---

## Problem Statement

Distributed cloud teams often juggle service inventories, environment-specific health statuses, and active incident notes across disconnected spreadsheets or chat threads. Frigga Pulse unifies:
- **Service Registry & Health Tracking** across `production`, `staging`, and `development` environments.
- **Incident Lifecycle Management** linked directly to affected services, with automatic `resolvedAt` timestamps and optional atomic service-status synchronization.
- **Live Fleet Telemetry Summary** showing total services, fleet health percentage, mean uptime, and active/critical incident counts.

---

## Features & Functionality

- **Summary Dashboard**: Real-time KPI cards for monitored services, fleet health percentage, mean uptime, and active/critical incidents.
- **Service Management (CRUD)**:
  - Register services with name, environment, region, owner team, status (`operational`, `degraded`, `outage`, `maintenance`), uptime %, health endpoint URL, and description.
  - Search by name/owner/region and filter by environment or status.
  - Quick inline status updates and cascade deletion of linked incidents.
- **Incident Management (CRUD)**:
  - Report incidents linked to an existing service with severity (`low`, `medium`, `high`, `critical`) and status (`open`, `investigating`, `mitigated`, `resolved`).
  - Optionally update the linked service's status when creating or resolving an incident.
  - Record resolution/mitigation notes and automatically track `resolvedAt` timestamps.
- **Validation & Error Handling**:
  - Mongoose schema validation (required fields, enum checks, URL validation, numeric bounds).
  - Centralized Express error middleware returning structured `400`, `404`, `409`, and `500` JSON responses.

---

## Technologies Used

- **Frontend**: React 19, Vite 6, Fetch API, Custom CSS
- **Backend**: Node.js, Express.js 4, CORS, dotenv
- **Database**: MongoDB 7 (via Docker Compose) & Mongoose 8 (`mongodb-memory-server` supported for zero-setup local dev & automated tests)
- **Testing**: Node.js built-in test runner (`node --test`), Supertest, `mongodb-memory-server`

---

## Application Architecture

```text
frigga-cloud-tracker/
├── docker-compose.yml              # Local MongoDB 7 container
├── package.json                    # Root convenience scripts
├── backend/
│   ├── .env.example
│   ├── src/
│   │   ├── app.js                  # Express app, /api/health, /api/summary, routes
│   │   ├── server.js               # DB connection, initial seed, HTTP server
│   │   ├── config/db.js            # MongoDB URI or mongodb-memory-server connector
│   │   ├── models/
│   │   │   ├── Service.js          # Service Mongoose schema & validators
│   │   │   └── Incident.js         # Incident Mongoose schema & serviceId ref
│   │   ├── controllers/
│   │   │   ├── serviceController.js
│   │   │   └── incidentController.js
│   │   ├── routes/
│   │   │   ├── serviceRoutes.js
│   │   │   └── incidentRoutes.js
│   │   ├── middleware/errorHandler.js
│   │   └── utils/seed.js           # Seeds sample services & incidents if DB is empty
│   └── tests/api.test.js           # Integration tests (API + MongoDB)
└── frontend/
    ├── vite.config.js              # Dev server proxy (/api -> http://localhost:5001)
    └── src/
        ├── App.jsx
        ├── api/client.js           # Typed API client with error extraction
        └── components/
            ├── SummaryCards.jsx
            ├── ServiceList.jsx
            ├── ServiceModal.jsx
            ├── IncidentBoard.jsx
            └── IncidentModal.jsx
```

---

## Setup & Installation

### Prerequisites
- Node.js 20+ and npm
- Docker Desktop (for local MongoDB) — *or* a MongoDB Atlas connection string — *or* run with `USE_IN_MEMORY_DB=true` for zero-dependency local testing.

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Start MongoDB (Docker)
```bash
docker compose up -d
```

### 3. Configure Environment Variables
```bash
cp backend/.env.example backend/.env
```
If you do not have Docker running, set `USE_IN_MEMORY_DB=true` in `backend/.env` (note: in-memory data resets when the server stops).

---

## Running the Application

Start the backend API (port `5001`):
```bash
npm run dev:backend
```

In a second terminal, start the React frontend (port `5173`):
```bash
npm run dev:frontend
```

Open **http://localhost:5173** in your browser. On first startup against an empty database, the backend automatically seeds 4 sample cloud services and 2 incidents.

### Running Tests & Build
```bash
# Backend API + MongoDB integration tests
npm run test:backend

# Frontend production build check
npm run build:frontend
```

---

## Screenshots & Short Demonstration

![Frigga Pulse Dashboard](docs/screenshots/frigga-pulse-dashboard.png)

- **Recorded Demo Video**: [frigga-pulse-demo.webm](docs/demo/frigga-pulse-demo.webm) (1280×800 live walkthrough of registering a service, reporting an incident with status sync, and resolving it).

### Quick Walkthrough
1. **Fleet Overview**: On startup, the top KPI strip displays total monitored services, fleet health %, mean uptime, and active/critical incident counts alongside the live `API Online · DB connected` status indicator.
2. **Register & Manage Services**: Click **+ Register Service** to add a microservice (environment, region, owner, health endpoint URL, uptime %), or change status inline (`operational`, `degraded`, `outage`, `maintenance`).
3. **Report & Resolve Incidents**: Click **+ Incident** on any service card to log an incident and optionally update the affected service's status atomically. In the **Incidents** tab, click **Mark Resolved** to record the `resolvedAt` timestamp and restore fleet health.

---

## Known Limitations

- **Authentication**: Single-workspace view without user login/RBAC (intended for internal team demo).
- **Real-time updates**: Uses request/response refresh rather than WebSockets/SSE; clicking actions refreshes state immediately.
- **In-memory fallback**: When `USE_IN_MEMORY_DB=true`, data is ephemeral and cleared on server restart; use Docker MongoDB or MongoDB Atlas for persistence.

---

## AI Development Experience (Code0 / CodeZero VS Code Extension)

This project is structured to pair with **Code0 / CodeZero (`frigga.code0`)** by Frigga Cloud Labs — a local-first VS Code workspace extension that builds a code graph across your codebase, enhances coding agents (e.g., Claude Code, Codex, Copilot CLI, or OpenRouter models) with full cross-stack context, and provides a built-in Visual Git client.

Below are **4 targeted development activities** mapped to specific parts of **Frigga Pulse** where Code0's code-graph context and visual Git workflow apply directly *(run these in VS Code with `frigga.code0` enabled and update the "Verified" notes with your own session observations)*:

### Activity 1: Cross-Stack Code Graph Indexing & Schema Alignment
- **Where Code0 helps**: Indexing both `backend/src/models/` and `frontend/src/` in Code0's local code graph ensures the AI assistant sees exact enum values (`SERVICE_STATUSES`, `INCIDENT_STATUSES`, `INCIDENT_SEVERITIES`) across Mongoose schemas and React modal `<select>` options.
- **Suggested Code0 prompt**: *"Using the indexed code graph, check that `Service.js`, `Incident.js`, `ServiceModal.jsx`, and `IncidentModal.jsx` share identical status/severity enums and validation constraints."*
- **What to independently verify**: Confirm enum values match in `backend/src/models/Service.js` and `frontend/src/components/ServiceModal.jsx`, and run `npm run build:frontend`.
- **Outcome**: Prevents silent 400 validation mismatches between frontend forms and MongoDB schemas.

### Activity 2: API Error Handling & Service-Status Sync Logic
- **Where Code0 helps**: Tracing `incidentController.js` alongside `errorHandler.js` to handle `ValidationError` (400), `CastError` (400), duplicate keys (409), missing `serviceId` references (404), and atomic `resolvedAt` + `serviceStatus` updates.
- **Suggested Code0 prompt**: *"Review `updateIncident` in `backend/src/controllers/incidentController.js` and `errorHandler.js` for edge cases when reopening a resolved incident or passing an invalid `serviceId`."*
- **What to independently verify**: Run `npm run test:backend` and confirm all 4 integration test cases in `backend/tests/api.test.js` pass.
- **Outcome**: Verified 400/404/409 error responses and automatic `resolvedAt` clearing on reopen.

### Activity 3: Frontend State Refresh & Duplicate Request Audit
- **Where Code0 helps**: Inspecting `frontend/src/App.jsx` and `frontend/src/api/client.js` with cross-file context to spot redundant network calls (e.g., `loadData` currently fetches `/api/services` both filtered and unfiltered).
- **Suggested Code0 prompt**: *"Analyze `loadData` in `frontend/src/App.jsx` and suggest how to avoid fetching `/api/services` twice when `serviceFilters` are set to default `'all'`."*
- **What to independently verify**: Open DevTools Network tab at `http://localhost:5173` and verify `/api/services` call count and modal refresh behavior.
- **Outcome**: Cleaner state synchronization and fewer redundant API requests.

### Activity 4: Integration Test Coverage & Visual Git Diff Review
- **Where Code0 helps**: Generating/reviewing Supertest + `mongodb-memory-server` test cases in `backend/tests/api.test.js` and reviewing staged changes in Code0's **Visual Git Client** before committing.
- **Suggested Code0 prompt**: *"Review `backend/tests/api.test.js` for missing edge cases (e.g., cascade deletion of incidents when deleting a service) and summarize the diff before commit."*
- **What to independently verify**: Run `npm run test:backend` (`4/4` passing) and inspect the commit diff in Code0's Visual Git view.
- **Outcome**: Confident, clean commits with verified API + database behavior.
