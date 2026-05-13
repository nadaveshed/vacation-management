# Vacation Management System

A full-stack web application for managing employee vacation requests. Employees can submit requests, and managers can approve or reject them — all through a clean, responsive UI.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [Getting Started](#getting-started)
- [API Reference](#api-reference)
- [Edge Cases & Validation](#edge-cases--validation)
- [Running Tests](#running-tests)
- [Technical Decisions](#technical-decisions)

---

## Tech Stack

| Layer      | Technology                                              |
|------------|---------------------------------------------------------|
| Frontend   | Vue 3, TypeScript, Vite, Pinia, Vue Router, Axios       |
| Backend    | Node.js, Express 5, TypeScript, TypeORM, Zod, Winston   |
| Database   | PostgreSQL 16 (Docker)                                  |
| Testing    | Jest, Supertest                                         |
| Dev Tools  | Nodemon, ts-node, Docker Compose                        |

---

## Project Structure

```
vacation-management/
├── docker-compose.yml          # PostgreSQL container
│
├── backend/
│   ├── .env                    # DB connection config
│   ├── src/
│   │   ├── server.ts           # Express app entry point
│   │   ├── seed.ts             # Default user + dummy data
│   │   ├── config/
│   │   │   └── database.ts     # TypeORM DataSource
│   │   ├── entities/
│   │   │   ├── User.ts
│   │   │   └── VacationRequest.ts
│   │   ├── dto/
│   │   │   ├── user.dto.ts     # Zod input schemas
│   │   │   └── vacation.dto.ts
│   │   ├── repositories/
│   │   │   ├── user.repository.ts
│   │   │   └── vacation.repository.ts
│   │   ├── services/
│   │   │   ├── user.service.ts
│   │   │   └── vacation.service.ts
│   │   ├── controllers/
│   │   │   ├── user.controller.ts
│   │   │   └── vacation.controller.ts
│   │   ├── routes/
│   │   │   ├── user.routes.ts
│   │   │   └── vacation.routes.ts
│   │   ├── middleware/
│   │   │   └── error-handler.ts
│   │   ├── utils/
│   │   │   └── logger.ts       # Winston logger
│   │   └── tests/
│   │       └── basic.test.ts
│
└── frontend/
    ├── index.html
    ├── vite.config.ts
    ├── tsconfig.json
    └── src/
        ├── main.ts
        ├── App.vue
        ├── types/index.ts          # Shared TS interfaces & enums
        ├── api/
        │   ├── axios.ts            # Configured Axios instance
        │   ├── users.ts
        │   └── vacations.ts
        ├── stores/
        │   ├── userStore.ts        # Pinia — users & current user
        │   └── vacationStore.ts    # Pinia — vacation requests
        ├── composables/
        │   ├── useSidebar.ts       # Sidebar open/close state
        │   └── useCurrentUser.ts
        ├── components/
        │   ├── common/
        │   │   ├── BaseButton.vue
        │   │   ├── BaseInput.vue
        │   │   ├── BaseModal.vue
        │   │   ├── Loader.vue
        │   │   ├── EmptyState.vue
        │   │   └── ErrorAlert.vue
        │   └── layout/
        │       ├── AppSidebar.vue
        │       └── AppTopbar.vue
        ├── modules/
        │   ├── requester/
        │   │   └── RequesterView.vue
        │   └── validator/
        │       └── ValidatorView.vue
        └── router/index.ts
```

---

## Database Schema

### `users`

| Column | Type      | Constraints          |
|--------|-----------|----------------------|
| id     | integer   | PK, auto-increment   |
| name   | varchar   | NOT NULL, UNIQUE      |
| role   | varchar   | default `'Requester'`|

**Roles:** `Requester` · `Validator`

---

### `vacation_requests`

| Column     | Type      | Constraints                        |
|------------|-----------|------------------------------------|
| id         | integer   | PK, auto-increment                 |
| user_id    | integer   | FK → users.id                      |
| start_date | date      | NOT NULL                           |
| end_date   | date      | NOT NULL                           |
| reason     | varchar   | nullable                           |
| status     | varchar   | default `'Pending'`                |
| comments   | varchar   | nullable (required on rejection)   |
| created_at | timestamp | auto-set on insert                 |

**Statuses:** `Pending` · `Approved` · `Rejected`

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) ≥ 18
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)

---

### 1 — Start the database

```bash
docker compose up -d
```

This starts a PostgreSQL 16 container on port **5432**.  
TypeORM will auto-create the tables on first run.

---

### 2 — Configure the backend

The default `.env` file is already included at `backend/.env`:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=password
DB_NAME=vacation_management
PORT=3000
```

---

### 3 — Install & run the backend

```bash
cd backend
npm install
npm run dev
```

The API will be available at `http://localhost:3000`.  
On first start it seeds a default **John Doe** user and sample vacation data.

---

### 4 — Install & run the frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend reads the backend URL from `VITE_API_URL` in `frontend/.env` (already configured for local dev). To point at a different backend, copy `.env.example` and edit the value:

```env
VITE_API_URL=https://your-backend.example.com/api
```

Open `http://localhost:5173` in your browser.

---

## API Reference

Base URL: `http://localhost:3000/api`

---

### Users

#### `GET /users`
Returns all users.

**Response `200`**
```json
[
  { "id": 1, "name": "John Doe", "role": "Requester" },
  { "id": 2, "name": "Jane Smith", "role": "Requester" }
]
```

---

#### `POST /users`
Create a new user (always created as `Requester`).

**Request body**
```json
{
  "name": "Alice Johnson"
}
```

**Response `201`**
```json
{
  "id": 3,
  "name": "Alice Johnson",
  "role": "Requester"
}
```

**Error — duplicate name `409`** (case-insensitive — `"alice johnson"` also conflicts)
```json
{ "message": "A user named \"Alice Johnson\" already exists" }
```

---

#### `POST /users/seed`
Seeds two default users (`John Doe` as Requester, `Jane Smith` as Validator). Only available when `NODE_ENV !== 'production'`. Returns `400` if users already exist.

> Sample vacation data is seeded automatically on server start via `runSeed()` — not through this endpoint.

---

### Vacation Requests

#### `GET /vacations`
Returns vacation requests. Supports optional query parameters:

| Parameter   | Type   | Example            | Description                          |
|-------------|--------|--------------------|--------------------------------------|
| `user_id`   | number | `?user_id=1`       | Filter by user                       |
| `status`    | string | `?status=Pending`  | Filter by status                     |
| `sort_by`   | string | `?sort_by=start_date` | Sort column (`start_date`, `end_date`). Defaults to `created_at`. |
| `sort_order`| string | `?sort_order=asc` | `asc` or `desc` (default: `desc`)    |

**Response `200`**
```json
[
  {
    "id": 1,
    "user_id": 1,
    "user": { "id": 1, "name": "John Doe", "role": "Requester" },
    "start_date": "2026-07-01",
    "end_date": "2026-07-05",
    "reason": "Summer vacation",
    "status": "Approved",
    "comments": null,
    "created_at": "2026-05-13T10:00:00.000Z"
  }
]
```

---

#### `POST /vacations`
Submit a new vacation request.

**Request body**
```json
{
  "user_id": 1,
  "start_date": "2026-08-01",
  "end_date": "2026-08-07",
  "reason": "Family trip"
}
```

**Response `201`**
```json
{
  "id": 5,
  "user_id": 1,
  "start_date": "2026-08-01",
  "end_date": "2026-08-07",
  "reason": "Family trip",
  "status": "Pending",
  "comments": null,
  "created_at": "2026-05-13T12:00:00.000Z"
}
```

**Error — overlapping request `409`**
```json
{ "message": "Date range overlaps with an existing request (2026-07-01 – 2026-07-05)" }
```

**Error — past dates `400`**
```json
{
  "message": "Validation error",
  "errors": [
    { "field": "start_date", "message": "start_date cannot be in the past" }
  ]
}
```

**Error — invalid range `400`**
```json
{
  "message": "Validation error",
  "errors": [
    { "field": "end_date", "message": "end_date must be on or after start_date" }
  ]
}
```

---

#### `PATCH /vacations/:id`
Approve or reject a request.

**Request body — approve**
```json
{
  "status": "Approved"
}
```

**Request body — reject (comment required)**
```json
{
  "status": "Rejected",
  "comments": "Insufficient team coverage during this period"
}
```

**Response `200`**
```json
{
  "id": 5,
  "status": "Rejected",
  "comments": "Insufficient team coverage during this period"
}
```

**Error — already actioned `409`**
```json
{ "message": "Request is already approved and cannot be changed" }
```

**Error — missing rejection comment `400`**
```json
{
  "message": "Validation error",
  "errors": [
    { "field": "comments", "message": "comments are required when rejecting a request" }
  ]
}
```

---

## Edge Cases & Validation

| Scenario | Behaviour |
|---|---|
| `end_date` before `start_date` | `400` validation error |
| `start_date` in the past | `400` validation error |
| Overlapping active request (Pending or Approved) | `409` conflict error |
| Approving/rejecting a non-Pending request | `409` conflict error |
| Rejecting without a comment | `400` validation error |
| Duplicate user name (case-insensitive) | `409` conflict error |
| Invalid `status` value in query/body | `400` validation error |
| API unreachable | Frontend shows error banner |

---

## Running Tests

```bash
cd backend
npm test
```

Integration tests use **Supertest** and run against the real PostgreSQL database.  
The test suite truncates tables before each run to ensure a clean state.

---

## Technical Decisions

### Backend
- **TypeORM** with `synchronize: true` in development — tables are auto-created/updated on startup. Disable in production.
- **Zod** for runtime validation — schemas are the single source of truth for input shapes and error messages.
- **Layered architecture** (Controller → Service → Repository) keeps each layer independently testable.
- **Global error handler** middleware catches all thrown errors so controllers never write error responses directly.
- **Winston** for structured logging — JSON in production, colourised in development. Morgan streams HTTP logs through Winston.
- **`require.main === module` guard** in `server.ts` — allows Supertest to import the Express app without starting the HTTP server. Tests initialise `AppDataSource` directly in `beforeAll`.

### Frontend
- **Pinia** stores replace local `ref` state — `userStore` and `vacationStore` are shared across all components.
- **`@/` alias** (Vite) — all imports use `@/` so directory moves never break import paths.
- **Reusable UI components** (`BaseButton`, `BaseInput`, `BaseModal`, etc.) enforce consistent styling and reduce duplication.
- **Feature modules** (`modules/requester/`, `modules/validator/`) group view logic by domain rather than by file type.
- **Axios** with a shared configured instance — base URL and headers are defined once; `getErrorMessage()` normalises all API errors uniformly.

### Known Limitations
- No authentication — any user can act as any role. Role-based access control would be a natural next step.
- `synchronize: true` should be replaced with TypeORM migrations before deploying to production.
- No pagination — large datasets will return all rows.
