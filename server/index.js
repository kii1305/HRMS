import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS_VALUE,
  verifySessionToken
} from './auth.js';
import pool from './db/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = Number(process.env.PORT) || 5000;

if (process.env.CORS_ORIGIN) {
  app.use(cors({ origin: process.env.CORS_ORIGIN, credentials: true }));
}
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) {
    console.log(`[API] ${req.method} ${req.path}`);
  }
  next();
});

const sendSuccess = (res, data, message = 'Success', status = 200) =>
  res.status(status).json({ success: true, message, data });
const sendError = (res, message, status = 500) =>
  res.status(status).json({ success: false, message });
const asyncRoute = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);
const asNumber = (value) => value == null ? 0 : Number(value);
const asDate = (value) => value || null;
const asJson = (value) => JSON.stringify(value ?? {});
const REGION_API_BASE = 'https://wilayah.id/api';
const REGION_LEVELS = new Set(['regencies', 'districts', 'villages']);

async function sendRegionList(res, path) {
  let response;
  try {
    response = await fetch(`${REGION_API_BASE}${path}`, {
      headers: { Accept: 'application/json' }
    });
  } catch (error) {
    console.error('Wilayah API request failed:', error.message);
    return sendError(res, 'Tidak dapat menghubungi layanan data wilayah.', 502);
  }

  if (!response.ok) {
    console.error(`Wilayah API returned HTTP ${response.status} for ${path}`);
    return sendError(res, 'Layanan data wilayah gagal memuat daftar.', 502);
  }

  let result;
  try {
    result = await response.json();
  } catch (error) {
    console.error('Wilayah API returned invalid JSON:', error.message);
    return sendError(res, 'Respons layanan data wilayah tidak valid.', 502);
  }

  if (!Array.isArray(result?.data)) {
    return sendError(res, 'Format data wilayah dari layanan tidak valid.', 502);
  }
  return sendSuccess(res, result.data);
}

function authenticate(req, res, next) {
  let token = req.headers.cookie
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE_NAME}=`))
    ?.slice(SESSION_COOKIE_NAME.length + 1);
  if (!token && req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.slice('Bearer '.length);
  }

  try {
    req.user = verifySessionToken(token);
  } catch (error) {
    console.error('Session verification configuration error:', error.message);
    return sendError(res, 'Autentikasi server belum dikonfigurasi.', 503);
  }
  if (!req.user) return sendError(res, 'Silakan login untuk mengakses data.', 401);

  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)
      && !['admin', 'hr'].includes(req.user.role)) {
    return sendError(res, 'Akses ditolak untuk peran akun ini.', 403);
  }
  return next();
}

const employeeSelect = `
  SELECT
    e.nip AS id,
    e.full_name AS name,
    e.email,
    e.phone,
    e.gender,
    e.birth_date AS "birthDate",
    e.address,
    d.name AS department,
    p.title AS position,
    e.join_date AS "joinDate",
    e.status,
    COALESCE(u.role, 'employee') AS role,
    manager.full_name AS manager,
    e.emergency_contact AS "emergencyContact",
    e.leave_quota AS "leaveQuota",
    e.avatar
  FROM employees e
  LEFT JOIN departments d ON d.id = e.department_id
  LEFT JOIN positions p ON p.id = e.position_id
  LEFT JOIN employees manager ON manager.id = e.manager_id
  LEFT JOIN users u ON u.employee_id = e.id
`;

const departmentSelect = `
  SELECT
    d.code AS id,
    d.code,
    d.name,
    manager.full_name AS manager,
    COUNT(e.id)::int AS "employeeCount",
    d.budget::float8 AS budget
  FROM departments d
  LEFT JOIN employees manager ON manager.id = d.manager_id
  LEFT JOIN employees e ON e.department_id = d.id
`;

const positionSelect = `
  SELECT
    p.code AS id,
    p.title,
    d.name AS department,
    p.level,
    p.base_salary::float8 AS "baseSalary"
  FROM positions p
  JOIN departments d ON d.id = p.department_id
`;

async function getEmployee(nip) {
  const { rows } = await pool.query(`${employeeSelect} WHERE e.nip = $1`, [nip]);
  return rows[0] || null;
}

async function getDepartment(code) {
  const { rows } = await pool.query(
    `${departmentSelect}
     WHERE d.code = $1
     GROUP BY d.id, manager.full_name`,
    [code]
  );
  return rows[0] || null;
}

async function getPosition(code) {
  const { rows } = await pool.query(`${positionSelect} WHERE p.code = $1`, [code]);
  return rows[0] || null;
}

async function getAttendance(id) {
  const { rows } = await pool.query(`
    SELECT
      COALESCE(a.external_id, a.id::text) AS id,
      e.nip AS "employeeId",
      e.full_name AS name,
      a.date::text AS date,
      TO_CHAR(a.check_in, 'HH24:MI') AS "checkIn",
      TO_CHAR(a.check_out, 'HH24:MI') AS "checkOut",
      a.status,
      a.location,
      a.verification_method AS "verifiedBy",
      a.notes
    FROM attendances a
    JOIN employees e ON e.id = a.employee_id
    WHERE a.id = $1
  `, [id]);
  return rows[0] || null;
}

async function getLeave(id) {
  const { rows } = await pool.query(`
    SELECT
      COALESCE(l.external_id, l.id::text) AS id,
      e.nip AS "employeeId",
      e.full_name AS name,
      d.name AS department,
      l.type,
      l.start_date::text AS "startDate",
      l.end_date::text AS "endDate",
      l.days_count AS days,
      l.reason,
      l.status,
      l.reject_reason AS "rejectReason",
      l.attachment,
      l.applied_date::text AS "appliedDate"
    FROM leaves l
    JOIN employees e ON e.id = l.employee_id
    LEFT JOIN departments d ON d.id = e.department_id
    WHERE l.id = $1
  `, [id]);
  return rows[0] || null;
}

async function getPayroll(id) {
  const { rows } = await pool.query(`
    SELECT
      COALESCE(p.external_id, p.id::text) AS id,
      e.nip AS "employeeId",
      e.full_name AS name,
      d.name AS department,
      pos.title AS position,
      p.period,
      p.base_salary::float8 AS "baseSalary",
      p.allowance_transport::float8 AS "allowanceTransport",
      p.allowance_meal::float8 AS "allowanceMeal",
      p.overtime::float8 AS overtime,
      p.deduction_tax::float8 AS "deductionTax",
      p.deduction_bpjs::float8 AS "deductionBPJS",
      p.net_salary::float8 AS "netSalary",
      p.status,
      p.paid_date::text AS "paidDate"
    FROM payrolls p
    JOIN employees e ON e.id = p.employee_id
    LEFT JOIN departments d ON d.id = e.department_id
    LEFT JOIN positions pos ON pos.id = e.position_id
    WHERE p.id = $1
  `, [id]);
  return rows[0] || null;
}

async function getClaim(id) {
  const { rows } = await pool.query(`
    SELECT
      COALESCE(c.external_id, c.id::text) AS id,
      e.nip AS "employeeId",
      e.full_name AS name,
      c.category,
      c.amount::float8 AS amount,
      c.date::text AS date,
      c.notes AS description,
      c.receipt,
      c.status,
      c.approved_amount::float8 AS "approvedAmount"
    FROM claims c
    JOIN employees e ON e.id = c.employee_id
    WHERE c.id = $1
  `, [id]);
  return rows[0] || null;
}

app.get('/api/v1/health', asyncRoute(async (req, res) => {
  const { rows: [counts] } = await pool.query(`
    SELECT
      (SELECT COUNT(*)::int FROM employees) AS employees,
      (SELECT COUNT(*)::int FROM departments) AS departments,
      (SELECT COUNT(*)::int FROM positions) AS positions,
      (SELECT COUNT(*)::int FROM attendances) AS attendance,
      (SELECT COUNT(*)::int FROM leaves) AS leaves,
      (SELECT COUNT(*)::int FROM payrolls) AS payroll,
      (SELECT COUNT(*)::int FROM claims) AS claims
  `);
  return sendSuccess(res, {
    status: 'UP',
    database: 'PostgreSQL (Supabase) Connected & Operational',
    timestamp: new Date().toISOString(),
    counts
  }, 'Database connection active');
}));

app.get('/api/v1/sync', authenticate, asyncRoute(async (req, res) => {
  const [employees, departmentsResult, positionsResult, attendanceResult, leavesResult,
    payrollResult, claimsResult, settingsResult] = await Promise.all([
    pool.query(`${employeeSelect} ORDER BY e.nip`),
    pool.query(`${departmentSelect} GROUP BY d.id, manager.full_name ORDER BY d.code`),
    pool.query(`${positionSelect} ORDER BY p.code`),
    pool.query(`
      SELECT COALESCE(a.external_id, a.id::text) AS id, e.nip AS "employeeId",
        e.full_name AS name, a.date::text AS date,
        TO_CHAR(a.check_in, 'HH24:MI') AS "checkIn",
        TO_CHAR(a.check_out, 'HH24:MI') AS "checkOut", a.status, a.location,
        a.verification_method AS "verifiedBy", a.notes
      FROM attendances a JOIN employees e ON e.id = a.employee_id
      ORDER BY a.date DESC, a.check_in DESC
    `),
    pool.query(`
      SELECT COALESCE(l.external_id, l.id::text) AS id, e.nip AS "employeeId",
        e.full_name AS name, d.name AS department, l.type,
        l.start_date::text AS "startDate", l.end_date::text AS "endDate",
        l.days_count AS days, l.reason, l.status, l.reject_reason AS "rejectReason",
        l.attachment, l.applied_date::text AS "appliedDate"
      FROM leaves l JOIN employees e ON e.id = l.employee_id
      LEFT JOIN departments d ON d.id = e.department_id
      ORDER BY l.applied_date DESC
    `),
    pool.query(`
      SELECT COALESCE(p.external_id, p.id::text) AS id, e.nip AS "employeeId",
        e.full_name AS name, d.name AS department, pos.title AS position,
        p.period, p.base_salary::float8 AS "baseSalary",
        p.allowance_transport::float8 AS "allowanceTransport",
        p.allowance_meal::float8 AS "allowanceMeal", p.overtime::float8 AS overtime,
        p.deduction_tax::float8 AS "deductionTax",
        p.deduction_bpjs::float8 AS "deductionBPJS",
        p.net_salary::float8 AS "netSalary", p.status, p.paid_date::text AS "paidDate"
      FROM payrolls p JOIN employees e ON e.id = p.employee_id
      LEFT JOIN departments d ON d.id = e.department_id
      LEFT JOIN positions pos ON pos.id = e.position_id
      ORDER BY p.period DESC, p.external_id
    `),
    pool.query(`
      SELECT COALESCE(c.external_id, c.id::text) AS id, e.nip AS "employeeId",
        e.full_name AS name, c.category, c.amount::float8 AS amount,
        c.date::text AS date, c.notes AS description, c.receipt, c.status,
        c.approved_amount::float8 AS "approvedAmount"
      FROM claims c JOIN employees e ON e.id = c.employee_id
      ORDER BY c.date DESC
    `),
    pool.query('SELECT key, value FROM settings ORDER BY key')
  ]);
  const settings = Object.fromEntries(settingsResult.rows.map(({ key, value }) => [key, value]));
  return sendSuccess(res, {
    employees: employees.rows,
    departments: departmentsResult.rows,
    positions: positionsResult.rows,
    attendance: attendanceResult.rows,
    leaves: leavesResult.rows,
    payroll: payrollResult.rows,
    claims: claimsResult.rows,
    settings
  }, 'Synchronized with PostgreSQL database');
}));

app.post('/api/v1/auth/login', asyncRoute(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!email || !password) return sendError(res, 'Email dan password wajib diisi', 400);

  const { rows: [user] } = await pool.query(`
    SELECT u.id, u.email, u.role, u.password_hash, e.nip AS employee_id,
      e.full_name AS name, e.avatar, d.name AS department, p.title AS position
    FROM users u
    LEFT JOIN employees e ON e.id = u.employee_id
    LEFT JOIN departments d ON d.id = e.department_id
    LEFT JOIN positions p ON p.id = e.position_id
    WHERE LOWER(u.email) = $1 AND u.is_active = TRUE
  `, [email]);
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return sendError(res, 'Kredensial tidak valid. Silakan periksa kembali email & kata sandi.', 401);
  }

  let token;
  try {
    token = createSessionToken({
      id: user.id,
      email: user.email,
      role: user.role,
      employeeId: user.employee_id,
      name: user.name || user.email,
      avatar: user.avatar
    });
  } catch (error) {
    console.error('Unable to create login session:', error.message);
    return sendError(res, 'Autentikasi server belum dikonfigurasi.', 503);
  }

  const secure = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';
  res.setHeader('Set-Cookie', [
    `${SESSION_COOKIE_NAME}=${token}`,
    'HttpOnly',
    'Path=/',
    'SameSite=Lax',
    `Max-Age=${SESSION_TTL_SECONDS_VALUE}`,
    ...(secure ? ['Secure'] : [])
  ].join('; '));

  return sendSuccess(res, {
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name || user.email,
      avatar: user.avatar,
      employeeId: user.employee_id,
      department: user.department,
      position: user.position
    },
    tokenExpiresIn: SESSION_TTL_SECONDS_VALUE
  }, 'Login berhasil');
}));

app.post('/api/v1/auth/logout', (req, res) => {
  res.setHeader('Set-Cookie', [
    `${SESSION_COOKIE_NAME}=`,
    'HttpOnly',
    'Path=/',
    'SameSite=Lax',
    'Max-Age=0',
    ...(process.env.NODE_ENV === 'production' || process.env.VERCEL === '1' ? ['Secure'] : [])
  ].join('; '));
  return sendSuccess(res, null, 'Logout berhasil');
});

app.use('/api/v1', authenticate);

app.get('/api/v1/regions/provinces', asyncRoute(async (_req, res) => (
  sendRegionList(res, '/provinces.json')
)));

app.get('/api/v1/regions/:level/:code', asyncRoute(async (req, res) => {
  const { level, code } = req.params;
  if (!REGION_LEVELS.has(level)) {
    return sendError(res, 'Tingkat wilayah tidak dikenal.', 400);
  }
  if (!/^\d{2}(?:\.\d{2}){0,2}$/.test(code)) {
    return sendError(res, 'Kode wilayah induk tidak valid.', 400);
  }
  return sendRegionList(res, `/${level}/${encodeURIComponent(code)}.json`);
}));

app.get('/api/v1/employees', asyncRoute(async (req, res) => {
  const { rows } = await pool.query(`${employeeSelect} ORDER BY e.nip`);
  return sendSuccess(res, rows);
}));

app.get('/api/v1/employees/:id', asyncRoute(async (req, res) => {
  const employee = await getEmployee(req.params.id);
  if (!employee) return sendError(res, 'Karyawan tidak ditemukan', 404);
  return sendSuccess(res, employee);
}));

app.post('/api/v1/employees', asyncRoute(async (req, res) => {
  const data = req.body;
  if (!data.name || !data.email) return sendError(res, 'Nama dan email wajib diisi', 400);
  const nip = data.id || `EMP-${Date.now()}`;
  const initials = data.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase();
  await pool.query(`
    INSERT INTO employees (
      nip, full_name, email, phone, gender, birth_date, address,
      department_id, position_id, join_date, status, manager_id,
      emergency_contact, leave_quota, avatar
    ) VALUES (
      $1, $2, $3, $4, $5, $6, $7,
      (SELECT id FROM departments WHERE name = $8 OR code = $8 LIMIT 1),
      (SELECT id FROM positions WHERE title = $9 OR code = $9 LIMIT 1),
      COALESCE($10::date, CURRENT_DATE), $11,
      (SELECT id FROM employees WHERE nip = $12 OR full_name = $12 LIMIT 1),
      $13::jsonb, $14::jsonb, $15
    )
  `, [
    nip, data.name, data.email, data.phone || null, data.gender || 'Laki-laki',
    asDate(data.birthDate), data.address || null, data.department || null,
    data.position || null, asDate(data.joinDate), data.status || 'Tetap',
    data.manager || null, asJson(data.emergencyContact), asJson(data.leaveQuota || {
      annual: 12, sick: 14, special: 3
    }), data.avatar || initials
  ]);
  return sendSuccess(res, await getEmployee(nip), 'Karyawan berhasil ditambahkan ke database', 201);
}));

app.put('/api/v1/employees/:id', asyncRoute(async (req, res) => {
  const current = await getEmployee(req.params.id);
  if (!current) return sendError(res, 'Karyawan tidak ditemukan', 404);
  const data = { ...current, ...req.body };
  await pool.query(`
    UPDATE employees SET
      full_name = $2, email = $3, phone = $4, gender = $5, birth_date = $6,
      address = $7,
      department_id = (SELECT id FROM departments WHERE name = $8 OR code = $8 LIMIT 1),
      position_id = (SELECT id FROM positions WHERE title = $9 OR code = $9 LIMIT 1),
      join_date = $10, status = $11,
      manager_id = (SELECT id FROM employees WHERE nip = $12 OR full_name = $12 LIMIT 1),
      emergency_contact = $13::jsonb, leave_quota = $14::jsonb,
      avatar = $15, updated_at = CURRENT_TIMESTAMP
    WHERE nip = $1
  `, [
    req.params.id, data.name, data.email, data.phone || null, data.gender || null,
    asDate(data.birthDate), data.address || null, data.department || null,
    data.position || null, asDate(data.joinDate), data.status || 'Probation',
    data.manager || null, asJson(data.emergencyContact), asJson(data.leaveQuota),
    data.avatar || null
  ]);
  return sendSuccess(res, await getEmployee(req.params.id), 'Data karyawan berhasil diperbarui');
}));

app.delete('/api/v1/employees/:id', asyncRoute(async (req, res) => {
  const { rowCount } = await pool.query('DELETE FROM employees WHERE nip = $1', [req.params.id]);
  if (!rowCount) return sendError(res, 'Karyawan tidak ditemukan', 404);
  return sendSuccess(res, { id: req.params.id }, 'Karyawan berhasil dihapus dari database');
}));

app.get('/api/v1/departments', asyncRoute(async (req, res) => {
  const { rows } = await pool.query(
    `${departmentSelect} GROUP BY d.id, manager.full_name ORDER BY d.code`
  );
  return sendSuccess(res, rows);
}));

app.post('/api/v1/departments', asyncRoute(async (req, res) => {
  const data = req.body;
  if (!data.name) return sendError(res, 'Nama departemen wajib diisi', 400);
  const { rows: [count] } = await pool.query('SELECT COUNT(*)::int AS count FROM departments');
  const code = data.code || data.id || `DEP${String(count.count + 1).padStart(3, '0')}`;
  await pool.query(`
    INSERT INTO departments (code, name, manager_id, budget)
    VALUES ($1, $2,
      (SELECT id FROM employees WHERE nip = $3 OR full_name = $3 LIMIT 1),
      $4
    )
  `, [code, data.name, data.manager || null, asNumber(data.budget)]);
  return sendSuccess(res, await getDepartment(code), 'Departemen berhasil ditambahkan', 201);
}));

app.put('/api/v1/departments/:id', asyncRoute(async (req, res) => {
  const data = req.body;
  const { rowCount } = await pool.query(`
    UPDATE departments SET
      name = COALESCE($2, name),
      manager_id = CASE WHEN $3::text IS NULL THEN manager_id
        ELSE (SELECT id FROM employees WHERE nip = $3 OR full_name = $3 LIMIT 1) END,
      budget = COALESCE($4, budget),
      updated_at = CURRENT_TIMESTAMP
    WHERE code = $1
  `, [
    req.params.id,
    data.name ?? null,
    data.manager ?? null,
    data.budget == null ? null : Number(data.budget)
  ]);
  if (!rowCount) return sendError(res, 'Departemen tidak ditemukan', 404);
  return sendSuccess(res, await getDepartment(req.params.id), 'Departemen berhasil diperbarui');
}));

app.delete('/api/v1/departments/:id', asyncRoute(async (req, res) => {
  const { rowCount } = await pool.query('DELETE FROM departments WHERE code = $1', [req.params.id]);
  if (!rowCount) return sendError(res, 'Departemen tidak ditemukan', 404);
  return sendSuccess(res, { id: req.params.id }, 'Departemen berhasil dihapus');
}));

app.get('/api/v1/positions', asyncRoute(async (req, res) => {
  const { rows } = await pool.query(`${positionSelect} ORDER BY p.code`);
  return sendSuccess(res, rows);
}));

app.post('/api/v1/positions', asyncRoute(async (req, res) => {
  const data = req.body;
  if (!data.title || !data.department) return sendError(res, 'Nama jabatan dan departemen wajib diisi', 400);
  const { rows: [count] } = await pool.query('SELECT COUNT(*)::int AS count FROM positions');
  const code = data.id || `POS${String(count.count + 1).padStart(3, '0')}`;
  const result = await pool.query(`
    INSERT INTO positions (code, title, department_id, level, base_salary)
    SELECT $1, $2, d.id, $4, $5
    FROM departments d
    WHERE d.name = $3 OR d.code = $3
    RETURNING code
  `, [code, data.title, data.department, data.level || 'Staff', asNumber(data.baseSalary)]);
  if (!result.rowCount) return sendError(res, 'Departemen tidak ditemukan di database', 400);
  return sendSuccess(res, await getPosition(code), 'Jabatan berhasil ditambahkan', 201);
}));

app.delete('/api/v1/positions/:id', asyncRoute(async (req, res) => {
  const { rowCount } = await pool.query('DELETE FROM positions WHERE code = $1', [req.params.id]);
  if (!rowCount) return sendError(res, 'Jabatan tidak ditemukan', 404);
  return sendSuccess(res, { id: req.params.id }, 'Jabatan berhasil dihapus');
}));

app.get('/api/v1/attendance', asyncRoute(async (req, res) => {
  const { rows } = await pool.query(`
    SELECT COALESCE(a.external_id, a.id::text) AS id, e.nip AS "employeeId",
      e.full_name AS name, a.date::text AS date,
      TO_CHAR(a.check_in, 'HH24:MI') AS "checkIn",
      TO_CHAR(a.check_out, 'HH24:MI') AS "checkOut", a.status, a.location,
      a.verification_method AS "verifiedBy", a.notes
    FROM attendances a JOIN employees e ON e.id = a.employee_id
    ORDER BY a.date DESC, a.check_in DESC
  `);
  return sendSuccess(res, rows);
}));

app.post('/api/v1/attendance', asyncRoute(async (req, res) => {
  const data = req.body;
  const employeeId = data.employeeId || 'EMP-001';
  const externalId = data.id || `ATT${Date.now()}`;
  const now = new Date();
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const { rows: [created] } = await pool.query(`
    INSERT INTO attendances (
      external_id, employee_id, date, check_in, check_out, status,
      verification_method, location, notes
    )
    SELECT $1, e.id, COALESCE($3::date, CURRENT_DATE), $4::time, $5::time,
      $6, $7, $8::jsonb, $9
    FROM employees e WHERE e.nip = $2
    RETURNING id
  `, [
    externalId, employeeId, asDate(data.date), data.checkIn || time,
    data.checkOut || null, data.status || 'Hadir', data.verifiedBy || 'Manual',
    asJson(data.location || 'Lokasi kantor'), data.notes || ''
  ]);
  if (!created) return sendError(res, 'Karyawan tidak ditemukan di database', 400);
  return sendSuccess(res, await getAttendance(created.id), 'Presensi berhasil dicatat ke database', 201);
}));

app.get('/api/v1/leaves', asyncRoute(async (req, res) => {
  const { rows } = await pool.query(`
    SELECT COALESCE(l.external_id, l.id::text) AS id, e.nip AS "employeeId",
      e.full_name AS name, d.name AS department, l.type,
      l.start_date::text AS "startDate", l.end_date::text AS "endDate",
      l.days_count AS days, l.reason, l.status, l.reject_reason AS "rejectReason",
      l.attachment, l.applied_date::text AS "appliedDate"
    FROM leaves l JOIN employees e ON e.id = l.employee_id
    LEFT JOIN departments d ON d.id = e.department_id
    ORDER BY l.applied_date DESC
  `);
  return sendSuccess(res, rows);
}));

app.post('/api/v1/leaves', asyncRoute(async (req, res) => {
  const data = req.body;
  if (!data.employeeId || !data.startDate || !data.endDate) {
    return sendError(res, 'Karyawan dan rentang tanggal cuti wajib diisi', 400);
  }
  const externalId = data.id || `LEV${Date.now()}`;
  const { rows: [created] } = await pool.query(`
    INSERT INTO leaves (
      external_id, employee_id, type, start_date, end_date, days_count,
      reason, status, attachment, applied_date
    )
    SELECT $1, e.id, $3, $4::date, $5::date, $6, $7, 'Pending', $8, CURRENT_DATE
    FROM employees e WHERE e.nip = $2
    RETURNING id
  `, [
    externalId, data.employeeId, data.type || 'Cuti Tahunan', data.startDate,
    data.endDate, Math.max(1, Number(data.days) || 1), data.reason || '',
    data.attachment || null
  ]);
  if (!created) return sendError(res, 'Karyawan tidak ditemukan di database', 400);
  return sendSuccess(res, await getLeave(created.id), 'Pengajuan cuti berhasil disimpan ke database', 201);
}));

app.put('/api/v1/leaves/:id/status', asyncRoute(async (req, res) => {
  const { status, rejectReason } = req.body;
  const { rows: [updated] } = await pool.query(`
    UPDATE leaves SET status = $2, reject_reason = $3, updated_at = CURRENT_TIMESTAMP
    WHERE external_id = $1
    RETURNING id
  `, [req.params.id, status, rejectReason || null]);
  if (!updated) return sendError(res, 'Pengajuan cuti tidak ditemukan', 404);
  return sendSuccess(res, await getLeave(updated.id), `Status cuti berhasil diperbarui menjadi ${status}`);
}));

app.get('/api/v1/payroll', asyncRoute(async (req, res) => {
  const { rows } = await pool.query(`
    SELECT COALESCE(p.external_id, p.id::text) AS id, e.nip AS "employeeId",
      e.full_name AS name, d.name AS department, pos.title AS position,
      p.period, p.base_salary::float8 AS "baseSalary",
      p.allowance_transport::float8 AS "allowanceTransport",
      p.allowance_meal::float8 AS "allowanceMeal", p.overtime::float8 AS overtime,
      p.deduction_tax::float8 AS "deductionTax",
      p.deduction_bpjs::float8 AS "deductionBPJS",
      p.net_salary::float8 AS "netSalary", p.status, p.paid_date::text AS "paidDate"
    FROM payrolls p JOIN employees e ON e.id = p.employee_id
    LEFT JOIN departments d ON d.id = e.department_id
    LEFT JOIN positions pos ON pos.id = e.position_id
    ORDER BY p.period DESC, p.external_id
  `);
  return sendSuccess(res, rows);
}));

app.post('/api/v1/payroll/generate', asyncRoute(async (req, res) => {
  const { period } = req.body;
  if (!period) return sendError(res, 'Periode payroll wajib ditentukan', 400);
  const client = await pool.connect();
  let createdCount = 0;
  try {
    await client.query('BEGIN');
    const { rows: [payrollSettings] } = await client.query(
      "SELECT value FROM settings WHERE key = 'payrollRules'"
    );
    const payrollRules = payrollSettings?.value || {};
    const taxRate = Number(payrollRules.taxRatePPh21) || 0;
    const bpjsRate = (Number(payrollRules.bpjsKesehatanRate) || 0)
      + (Number(payrollRules.bpjsKetenagakerjaanRate) || 0);
    const { rows: employees } = await client.query(`
      SELECT e.id, e.nip, COALESCE(pos.base_salary, 0)::float8 AS base_salary
      FROM employees e
      LEFT JOIN positions pos ON pos.id = e.position_id
      WHERE e.status <> 'Resigned'
      ORDER BY e.nip
    `);
    for (const employee of employees) {
      const base = employee.base_salary;
      const transport = 0;
      const meal = 0;
      const overtime = 0;
      const tax = Math.round(base * taxRate / 100);
      const bpjs = Math.round(base * bpjsRate / 100);
      const net = base + transport + meal + overtime - tax - bpjs;
      const externalId = `PAY-${period.replace(/\s+/g, '')}-${employee.nip}`;
      const result = await client.query(`
        INSERT INTO payrolls (
          external_id, employee_id, period, base_salary, allowance_transport,
          allowance_meal, overtime, deduction_tax, deduction_bpjs, net_salary,
          status, paid_date
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'Draft', NULL)
        ON CONFLICT (employee_id, period) DO NOTHING
      `, [externalId, employee.id, period, base, transport, meal, overtime, tax, bpjs, net]);
      createdCount += result.rowCount;
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
  return sendSuccess(res, { count: createdCount, period },
    `Payroll berhasil digenerate untuk ${createdCount} karyawan.`);
}));

app.get('/api/v1/claims', asyncRoute(async (req, res) => {
  const { rows } = await pool.query(`
    SELECT COALESCE(c.external_id, c.id::text) AS id, e.nip AS "employeeId",
      e.full_name AS name, c.category, c.amount::float8 AS amount,
      c.date::text AS date, c.notes AS description, c.receipt, c.status,
      c.approved_amount::float8 AS "approvedAmount"
    FROM claims c JOIN employees e ON e.id = c.employee_id
    ORDER BY c.date DESC
  `);
  return sendSuccess(res, rows);
}));

app.post('/api/v1/claims', asyncRoute(async (req, res) => {
  const data = req.body;
  if (!data.employeeId || !data.category) return sendError(res, 'Karyawan dan kategori klaim wajib diisi', 400);
  const externalId = data.id || `CLM${Date.now()}`;
  const { rows: [created] } = await pool.query(`
    INSERT INTO claims (
      external_id, employee_id, title, category, amount, date, notes,
      receipt, status, approved_amount
    )
    SELECT $1, e.id, $3, $4, $5, COALESCE($6::date, CURRENT_DATE),
      $7, $8, 'Pending', NULL
    FROM employees e WHERE e.nip = $2
    RETURNING id
  `, [
    externalId, data.employeeId, data.title || data.category, data.category,
    Number(data.amount), asDate(data.date), data.description || '',
    data.receipt || null
  ]);
  if (!created) return sendError(res, 'Karyawan tidak ditemukan di database', 400);
  return sendSuccess(res, await getClaim(created.id), 'Klaim berhasil diajukan dan disimpan ke database', 201);
}));

app.put('/api/v1/claims/:id/status', asyncRoute(async (req, res) => {
  const { status, approvedAmount } = req.body;
  const { rows: [updated] } = await pool.query(`
    UPDATE claims SET status = $2, approved_amount = $3
    WHERE external_id = $1
    RETURNING id
  `, [req.params.id, status, approvedAmount ?? null]);
  if (!updated) return sendError(res, 'Klaim tidak ditemukan', 404);
  return sendSuccess(res, await getClaim(updated.id),
    `Klaim berhasil ${status === 'Approved' ? 'disetujui' : 'ditolak'}`);
}));

app.get('/api/v1/settings', asyncRoute(async (req, res) => {
  const { rows } = await pool.query('SELECT key, value FROM settings ORDER BY key');
  return sendSuccess(res, Object.fromEntries(rows.map(({ key, value }) => [key, value])));
}));

app.put('/api/v1/settings', asyncRoute(async (req, res) => {
  const data = req.body;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (const [key, value] of Object.entries(data)) {
      await client.query(`
        INSERT INTO settings (key, value) VALUES ($1, $2::jsonb)
        ON CONFLICT (key) DO UPDATE
        SET value = EXCLUDED.value, updated_at = CURRENT_TIMESTAMP
      `, [key, asJson(value)]);
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
  return sendSuccess(res, data, 'Pengaturan sistem berhasil disimpan ke database');
}));

const DIST_DIR = path.resolve(__dirname, '../dist');
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
      return res.sendFile(path.join(DIST_DIR, 'index.html'));
    }
    next();
  });
}

app.use((err, req, res, next) => {
  console.error('API request failed:', err);
  if (res.headersSent) return next(err);
  return sendError(res, 'Terjadi kesalahan pada server/database.');
});

async function startServer() {
  await pool.query('SELECT 1');
  app.listen(PORT, () => {
    console.log(`HRMS API server running on port ${PORT}`);
    console.log('Connected to PostgreSQL database.');
  });
}

if (process.env.VERCEL !== '1') {
  startServer().catch(async (error) => {
    console.error('Unable to start HRMS API:', error);
    await pool.end();
    process.exitCode = 1;
  });
}

export default app;
