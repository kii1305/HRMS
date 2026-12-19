import 'dotenv/config';
import bcrypt from 'bcryptjs';
import pool from './database.js';

const email = process.env.HRMS_ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.HRMS_ADMIN_PASSWORD;

if (!email || !password) {
  throw new Error('Set HRMS_ADMIN_EMAIL and HRMS_ADMIN_PASSWORD before creating an admin account.');
}

if (password.length < 12) {
  throw new Error('HRMS_ADMIN_PASSWORD must contain at least 12 characters.');
}

try {
  const passwordHash = await bcrypt.hash(password, 12);
  await pool.query(`
    INSERT INTO users (employee_id, email, password_hash, role)
    VALUES ((SELECT id FROM employees WHERE email = $1), $1, $2, 'admin')
    ON CONFLICT (email) DO UPDATE
    SET password_hash = EXCLUDED.password_hash,
        employee_id = COALESCE(EXCLUDED.employee_id, users.employee_id),
        role = 'admin',
        is_active = TRUE,
        updated_at = CURRENT_TIMESTAMP
  `, [email, passwordHash]);
  console.log(`Admin account configured for ${email}.`);
} finally {
  await pool.end();
}
