# HRMS Database

The application database is PostgreSQL 15+ hosted by Supabase. The executable schema is maintained in [`server/migrations/001_initial_schema.sql`](../server/migrations/001_initial_schema.sql); use that migration as the source of truth rather than copying an older schema draft.

## Connect a Supabase project

1. Create a Supabase project and open **Connect** → **Session pooler** to copy its PostgreSQL connection string. The direct database endpoint may require IPv6; the session pooler works for typical IPv4 hosting.
2. Copy `.env.example` to `.env` and set `DATABASE_URL` to that connection string. Keep `.env` private; never prefix the database URL with `VITE_`.
3. From the `HRMS` directory, run:

   ```powershell
   npm install
   npm run db:migrate
   npm run db:seed-demo
   ```

   `db:seed-demo` is optional and inserts only the anonymized sample data. Skip it for an empty database.

4. Optionally create an administrator using secrets supplied through environment variables:

   ```powershell
   $env:HRMS_ADMIN_EMAIL = "admin@example.invalid"
   $env:HRMS_ADMIN_PASSWORD = "<use-a-unique-password-of-at-least-12-characters>"
   npm run db:create-admin
   ```

5. Start the API and frontend with `npm run dev`. The API uses the server-only `DATABASE_URL`; the browser must never receive it.

The migration runner records applied files in `schema_migrations` and wraps each migration in a transaction. The old local SQLite file is not imported or uploaded automatically.

## Schema and relationships

- `departments` and `positions` hold organization reference data. Positions belong to a department.
- `employees` stores employee profile data; department, position, and manager links are foreign keys. `nip` is the stable employee identifier used by the existing API.
- `users` stores an optional employee link, role, active state, and bcrypt password hash.
- `attendances`, `leaves`, `payrolls`, and `claims` reference employees. Their UUID primary keys are internal; `external_id` preserves the UI's existing record identifiers.
- `settings` stores application configuration as JSONB.
- `session` is available for a future PostgreSQL-backed Express session store.
- `schema_migrations` tracks migration versions.

The schema uses UUID primary keys, `JSONB` for structured profile/settings data, checks for supported statuses, foreign-key delete behavior, and indexes for common lookups. A few fields (`code`, `external_id`, `avatar`, leave attachment/date, and settings) extend the original design so it can represent the current application API without storing denormalized employee names in each table.

Non-local PostgreSQL connections require TLS with certificate verification. If Node reports an untrusted/self-signed certificate chain, download the Supabase root certificate from **Database Settings → SSL Configuration** and set `SUPABASE_CA_CERT` in the local `.env` to that certificate's file path. Do not disable certificate validation to work around TLS errors.

## Deployment configuration

For Vercel, the Vite frontend and Express API are deployed in the same project. Set `DATABASE_URL` to Supabase's **Transaction pooler** URL (port `6543`) and set `SESSION_SECRET` to at least 32 random bytes in the Vercel project environment. Do not set `DATABASE_URL` as a `VITE_` variable. The public root certificate is bundled for server-side TLS verification; the local `.env` and certificate path are not deployed.

All data endpoints require a signed session cookie; write endpoints require an `admin` or `hr` role. The health endpoint is public and returns counts only. Create the first admin separately with `npm run db:create-admin`. Do not use real employee records until authorization has been reviewed for production.

## Query rules

Always parameterize PostgreSQL values:

```js
await pool.query('SELECT * FROM employees WHERE email = $1', [email]);
```

Use a checked-out client and `BEGIN` / `COMMIT` / `ROLLBACK` for multi-step writes.
