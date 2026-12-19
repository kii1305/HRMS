# Target Full-Stack Architecture — HRMS Enterprise

## 1. Executive Summary & System Overview

This document defines the production target architecture for **HRMS Enterprise (PT LVD Induction Indonesia)**. The system transitions from a client-side prototype utilizing browser `localStorage` to a secure, maintainable, production-ready Full-Stack web application.

The core design philosophy is **evolutionary and non-destructive**:
- **Frontend**: Retains the existing Vanilla JavaScript (ES Modules), Vite SPA router, and CSS design system without migrating to React or Next.js.
- **Backend**: Node.js with Express (ES Modules) providing a RESTful API under `/api/v1`.
- **Database**: PostgreSQL hosted on Supabase, managed via versioned SQL migrations and raw parameterized SQL queries using `node-postgres` (`pg`).
- **Security**: Server-managed HTTP-Only session cookies, password hashing, and server-side Role-Based Access Control (RBAC).
- **Deployment**: Monolithic deployment on Render (Express serving static Vite production assets and API endpoints) connected to Supabase managed PostgreSQL.

---

## 2. System Architecture Diagram

```mermaid
flowchart TB
    subgraph Client ["Browser Client (Vite SPA)"]
        UI["Vanilla JS UI Components & Pages"]
        Router["Hash Router (src/js/router.js)"]
        APIClient["Async API Service (src/js/services/api.js)"]
        UI --> Router
        Router --> APIClient
    end

    subgraph Host ["Render Web Service (Node.js / Express)"]
        StaticServer["Express Static Middleware (dist/)"]
        APIRouter["Express API Router (/api/v1)"]
        AuthMw["Session & Auth Middleware"]
        RBACMw["RBAC Authorization Middleware"]
        Controllers["API Controllers (Employees, Auth, etc.)"]
        DBPool["node-postgres (pg) Connection Pool"]

        APIClient -->|HTTPS + HTTP-Only Cookie| APIRouter
        APIRouter --> AuthMw
        AuthMw --> RBACMw
        RBACMw --> Controllers
        Controllers --> DBPool
    end

    subgraph Database ["Supabase (Managed PostgreSQL)"]
        PGDB[(PostgreSQL DB)]
        SessionTable[(session Table)]
        AppTables[(employees, departments, etc.)]

        DBPool -->|TLS / Connection String| PGDB
        PGDB --- SessionTable
        PGDB --- AppTables
    end
```

---

## 3. Technology Stack & Component Responsibilities

| Layer | Technology | Responsibilities |
|---|---|---|
| **Frontend Framework** | Vanilla JavaScript (ES Modules) | DOM manipulation, reactive component rendering, modal handling, toast feedback |
| **Frontend Bundler** | Vite 5.4.14 | HMR dev server, ES module bundling, production asset minification to `dist/` |
| **Backend Runtime** | Node.js (v20+ LTS) | Server-side execution using native ES modules (`"type": "module"`) |
| **Backend Web Framework** | Express.js 4.x | HTTP routing, request parsing, session middleware, error handling |
| **Database Engine** | PostgreSQL 15+ (Supabase) | ACID-compliant relational data store, constraints, indexes, session persistence |
| **Database Driver** | `node-postgres` (`pg`) | Connection pooling, parameterized SQL queries, transaction management |
| **Session Management** | `express-session` + `connect-pg-simple` | Server-side session storage inside PostgreSQL `session` table |
| **Password Security** | `bcrypt` (or `argon2`) | Salted password hashing and verification |
| **Deployment Platform** | Render (Web Service) + Supabase | Host Node.js app & managed database |

---

## 4. End-to-End Data & Request Flow

```text
1. Browser UI Action (e.g. Click "Simpan Karyawan")
   │
2. Async API Call: api.createEmployee(payload)
   │ (Sends POST /api/v1/employees with credentials: 'include')
   ▼
3. Express Server (Render) receives request
   │
4. express-session middleware reads connect.sid cookie
   │ └── Validates session against PostgreSQL `session` table
   ▼
5. requireAuth & requireRole(['admin', 'hr']) middleware
   │ ├── If invalid: returns 401 Unauthorized or 403 Forbidden (JSON)
   │ └── If valid: attaches req.user to request object
   ▼
6. EmployeeController.create(req, res)
   │ └── Validates payload input schema
   ▼
7. DB Service executes Parameterized Query via pg Pool:
   │    INSERT INTO employees (name, email, department_id, ...) 
   │    VALUES ($1, $2, $3, ...) RETURNING *;
   ▼
8. Supabase PostgreSQL executes query & returns inserted row
   │
9. Controller formats JSON response envelope:
   │    { success: true, data: { ... }, message: "Karyawan berhasil ditambahkan" }
   ▼
10. Async API Client receives JSON
   │
11. UI Page Renderer updates DOM & displays Toast Notification
```

---

## 5. Synchronous `localStorage` to Asynchronous API Migration Strategy

### The Architectural Problem
The initial prototype used synchronous calls to `store.js`:
```js
// Synchronous pattern (Prototype)
const employees = store.getEmployees(); // returns Array immediately
```
Direct replacement with `fetch()` fails because HTTP requests return `Promise` objects. Simply turning `store.getEmployees()` into `async` without updating page component callers will break rendering pipeline.

### Migration Strategy (Phased Layering)

1. **Layer 1: Create `src/js/services/api.js` (Async HTTP Client)**
   - Implements native `fetch` wrapper handling base URL (`/api/v1`), header management (`Content-Type: application/json`), credentials (`credentials: 'include'`), and standard error handling.

2. **Layer 2: Async State Store (`src/js/store.js` Refactoring)**
   - Refactor `store.js` methods to be `async` and act as an in-memory cache/state manager backed by `api.js`.
   - Methods like `async fetchEmployees()` query the API, update internal cache, and notify subscribers via `emit()`.

3. **Layer 3: Page Renderer Async Adaptation**
   - Update UI Page Controllers (`src/js/pages/*.js`) to render shell/skeleton loading state first, call `await store.fetchEmployees()`, and render populated tables/charts upon Promise resolution.
   - Add error UI fallback (toast notification or inline alert) if API call fails.

---

## 6. Environment & Configuration Management

### Environment Isolation Rules
- **Zero Credentials in Code**: Database URLs, API keys, and session secrets MUST NOT be committed to git or exposed to frontend client code.
- **Vite Prefix Safety**: Only environment variables prefixed with `VITE_` are exposed to client code. `DATABASE_URL` and `SESSION_SECRET` must NOT have the `VITE_` prefix.

### Configuration Schema

| Environment Variable | Scope | Local Dev Value | Production (Render) Value |
|---|---|---|---|
| `PORT` | Server | `5000` | Dynamic (`process.env.PORT`) |
| `NODE_ENV` | Server | `development` | `production` |
| `DATABASE_URL` | Server | `postgres://postgres:pass@localhost:5432/hrms` | `postgres://postgres.[ref]:[pass]@aws-0-[region].pooler.supabase.com:6543/postgres` |
| `SESSION_SECRET` | Server | `dev-secret-key-change-in-prod` | Long random string (32+ chars) |
| `SESSION_MAX_AGE_MS` | Server | `86400000` (24h) | `86400000` (24h) |
| `CORS_ORIGIN` | Server | `http://localhost:3000` | `https://hrms-enterprise.onrender.com` |

---

## 7. Security Architecture & RBAC Matrix

### Security Guarantees
1. **Server-Side Enforcement**: All authorization logic is executed on Express server middlewares. Client-side role checks are strictly for hiding/showing UI elements.
2. **Session Cookie Security**:
   - `HttpOnly: true` (prevents JavaScript `document.cookie` access / XSS theft).
   - `Secure: true` in production (enforces HTTPS delivery).
   - `SameSite: 'lax'` (mitigates CSRF attacks).
3. **Password Security**: Salted hashing with `bcrypt` (cost factor 12). Passwords are never stored or logged in plain text.
4. **SQL Injection Defense**: 100% of database queries use `pg` positional parameters (`$1`, `$2`). Dynamic string interpolation in SQL queries is strictly prohibited.

### RBAC Authorization Matrix

| Feature / Endpoint | Admin | HR Manager | Employee |
|---|:---:|:---:|:---:|
| Login / Logout / View Own Profile | ✅ | ✅ | ✅ |
| View Own Attendance & Leave History | ✅ | ✅ | ✅ |
| Submit Own Leave & Claim Requests | ✅ | ✅ | ✅ |
| View All Employees (`GET /employees`) | ✅ | ✅ | ❌ |
| Create / Edit Employee (`POST/PUT /employees`) | ✅ | ✅ | ❌ |
| Delete Employee (`DELETE /employees/:id`) | ✅ | ❌ | ❌ |
| Manage Department & Positions | ✅ | ✅ | ❌ |
| Approve / Reject Leave & Claims | ✅ | ✅ | ❌ |
| Generate & Process Payroll | ✅ | ✅ | ❌ |
| View System Settings | ✅ | ❌ | ❌ |

---

## 8. Testing & Verification Strategy

1. **Database Layer Testing**:
   - Migration script verification (`npm run db:migrate`).
   - Query parameterization audit (grep for raw SQL concatenation).
2. **API Endpoint Testing**:
   - Integration tests using Node.js test runner or Supertest.
   - Verify HTTP status codes: `200` (Success), `201` (Created), `400` (Bad Input), `401` (Unauthenticated), `403` (Forbidden), `404` (Not Found).
3. **Authentication & Session Testing**:
   - Verify session cookie issuance upon successful login.
   - Verify cookie destruction upon logout.
   - Verify rejection of unauthenticated requests to protected endpoints.
4. **UI Integration Testing**:
   - Verify async rendering flow (skeleton -> data populated -> user interaction -> toast notification).
