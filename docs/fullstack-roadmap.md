# Full-Stack Implementation Roadmap & Task Breakdown — HRMS Enterprise

This document breaks down the full-stack transformation of HRMS Enterprise into small, sequential, dependency-ordered tasks with clear acceptance criteria.

---

## Task Dependency Pipeline

```mermaid
flowchart TD
    T1["Task 1: Server Infra & Database Migrations"] --> T2["Task 2: Auth System & Session Middleware"]
    T2 --> T3["Task 3: Employee & Reference REST API"]
    T3 --> T4["Task 4: Frontend Async API & Router Guard Integration"]
    T4 --> T5["Task 5: Production Build & Deployment Setup"]
```

---

## Detailed Task Specifications

### 📌 Task 1: Server Infrastructure & Database Setup (Migrations & Pool)
- **Priority**: Critical (P0)
- **Dependencies**: None
- **Scope**:
  1. Create `server/` directory layout: `server/config/`, `server/db/`, `server/migrations/`, `server/scripts/`.
  2. Implement database connection pool module (`server/db/pool.js`) using `node-postgres` (`pg`) with SSL support for Supabase.
  3. Create SQL migration scripts:
     - `server/migrations/001_initial_schema.sql` (Creates tables, constraints, indexes).
     - `server/migrations/002_seed_initial_data.sql` (Seeds HR Admin user, departments, positions, and mock employees).
  4. Create migration runner script (`server/scripts/migrate.js`) callable via `npm run db:migrate`.
  5. Add backend scripts and dependencies (`express`, `pg`, `dotenv`) to `package.json`.

- **Acceptance Criteria (AC)**:
  - `npm run db:migrate` connects to PostgreSQL database, executes migrations without errors, and creates all tables and indexes.
  - Table schemas strictly enforce foreign key constraints, unique constraints (`email`, `nip`), and `CHECK` rules.
  - `server/db/pool.js` executes sample query (`SELECT NOW()`) successfully.

---

### 📌 Task 2: Authentication System & Session Middleware
- **Priority**: High (P1)
- **Dependencies**: Task 1
- **Scope**:
  1. Initialize Express app entrypoint (`server/index.js`).
  2. Configure `express-session` with `connect-pg-simple` store to persist sessions in PostgreSQL `session` table.
  3. Create authentication controller (`server/controllers/auth.controller.js`) and routes (`server/routes/auth.routes.js`):
     - `POST /api/v1/auth/login` (verifies email & salted password with `bcrypt`).
     - `POST /api/v1/auth/logout` (destroys session & clears cookie).
     - `GET /api/v1/auth/me` (returns current logged-in user profile).
  4. Implement authentication (`requireAuth`) and RBAC authorization (`requireRole`) middlewares.

- **Acceptance Criteria (AC)**:
  - Valid credentials log in user and set secure `HttpOnly` session cookie (`connect.sid`).
  - Invalid credentials return HTTP 401 Unauthorized with standardized JSON error envelope.
  - Protected endpoints reject unauthenticated calls with HTTP 401.
  - Calls with insufficient roles return HTTP 403 Forbidden.

---

### 📌 Task 3: REST API Endpoints for Employee Management & Reference Data
- **Priority**: High (P1)
- **Dependencies**: Task 2
- **Scope**:
  1. Implement reference endpoints:
     - `GET /api/v1/departments`
     - `GET /api/v1/positions`
  2. Implement Employee controller (`server/controllers/employee.controller.js`) and routes (`server/routes/employee.routes.js`):
     - `GET /api/v1/employees` (supports pagination `page`, `limit`, search `search`, department filter `department_id`).
     - `GET /api/v1/employees/:id`
     - `POST /api/v1/employees` (requires `admin` or `hr` role).
     - `PUT /api/v1/employees/:id` (requires `admin` or `hr` role).
     - `DELETE /api/v1/employees/:id` (requires `admin` role).
  3. Enforce 100% query parameterization (`$1`, `$2`).

- **Acceptance Criteria (AC)**:
  - Endpoint `GET /api/v1/employees` returns paginated list with total records and pages metadata.
  - Creating/updating employee validates input fields and returns HTTP 400 on error.
  - Attempting to duplicate existing email or NIP returns HTTP 409 Conflict.
  - All SQL queries use `pg` positional parameters.

---

### 📌 Task 4: Frontend Async API Integration & Router Guard Migration
- **Priority**: High (P1)
- **Dependencies**: Task 3
- **Scope**:
  1. Create `src/js/services/api.js` wrapper handling HTTP requests to `/api/v1` with `credentials: 'include'`.
  2. Refactor `src/js/store.js` to async cache manager communicating with `api.js`.
  3. Update `src/js/router.js` to perform session checks via `GET /api/v1/auth/me` and enforce client-side navigation guards.
  4. Update `src/js/pages/login.js`, `employees.js`, and `employee-form.js` to handle async Promise resolution, display loading spinners/skeletons, and render toast notifications upon API response.

- **Acceptance Criteria (AC)**:
  - User can log in via frontend UI, receiving HTTP-only session cookie.
  - Employee list loads asynchronously from backend PostgreSQL database.
  - Adding or editing employee in UI persists to database and re-renders table without page reload.
  - Accessing protected UI routes without active session redirects to `#/login`.

---

### 📌 Task 5: Production Build, Static Hosting & Deployment Setup
- **Priority**: Medium (P2)
- **Dependencies**: Task 4
- **Scope**:
  1. Configure Express server in `server/index.js` to serve Vite static build files from `dist/` in production mode.
  2. Create `.env.example` documenting required environment variables.
  3. Verify Vite production build (`npm run build`).
  4. Prepare package scripts: `"start": "node server/index.js"`.
  5. Validate production setup locally before deploying to Render & Supabase.

- **Acceptance Criteria (AC)**:
  - Running `npm run build` generates clean `dist/` directory.
  - Running `npm start` launches Express server serving Vite SPA on `/` and REST API on `/api/v1`.
  - Application builds and runs without environment variable leaks or broken path references.
