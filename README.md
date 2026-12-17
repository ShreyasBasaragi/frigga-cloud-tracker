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

## Known Limitations

- **Authentication**: Single-workspace view without user login/RBAC (intended for internal team demo).
- **Real-time updates**: Uses request/response refresh rather than WebSockets/SSE; clicking actions refreshes state immediately.
- **In-memory fallback**: When `USE_IN_MEMORY_DB=true`, data is ephemeral and cleared on server restart; use Docker MongoDB or MongoDB Atlas for persistence.

---

## AI Development Experience (Code0 VS Code Extension)

> **Note**: Before submitting your repository, open this project in VS Code with the **Code0 (`frigga.code0`)** extension installed and complete 3–5 concrete development/review/debugging activities below with your actual observations and verifications.

### Activity 1: [e.g., Architecture & Schema Review]
- **How Code0 helped**: *(Describe the prompt/task you ran in Code0)*
- **What I independently verified**: *(e.g., Checked Mongoose enum values, unique index behavior, and `resolvedAt` state transitions)*
- **Final outcome**: *(Resulting improvement or confirmation)*

### Activity 2: [e.g., API Error Handling & Edge Cases]
- **How Code0 helped**: *(Describe how Code0 assisted with `errorHandler.js` or controller validation)*
- **What I independently verified**: *(Tested 400, 404, and 409 responses via `npm run test:backend`)*
- **Final outcome**: *(Resulting fix or test coverage)*

### Activity 3: [e.g., React Component Refactoring / UI Polish]
- **How Code0 helped**: *(Describe how Code0 assisted with `ServiceList.jsx`, `IncidentModal.jsx`, or state updates)*
- **What I independently verified**: *(Verified modal form validation, filter queries, and `npm run build:frontend`)*
- **Final outcome**: *(Resulting UI behavior)*
