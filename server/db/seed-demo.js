import 'dotenv/config';
import pool from './database.js';
import {
  INITIAL_ATTENDANCE,
  INITIAL_CLAIMS,
  INITIAL_DEPARTMENTS,
  INITIAL_EMPLOYEES,
  INITIAL_LEAVES,
  INITIAL_PAYROLL,
  INITIAL_POSITIONS,
  INITIAL_SETTINGS
} from '../../src/js/utils/mock-data.js';

async function seedDemoData() {
  const { rows: [state] } = await pool.query(`
    SELECT
      EXISTS (SELECT 1 FROM departments)
      OR EXISTS (SELECT 1 FROM positions)
      OR EXISTS (SELECT 1 FROM employees)
      OR EXISTS (SELECT 1 FROM attendances)
      OR EXISTS (SELECT 1 FROM leaves)
      OR EXISTS (SELECT 1 FROM payrolls)
      OR EXISTS (SELECT 1 FROM claims) AS has_data
  `);
  if (state.has_data) {
    console.log('Demo seed skipped because the database already contains application data.');
    return;
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    for (const department of INITIAL_DEPARTMENTS) {
      await client.query(`
        INSERT INTO departments (code, name, budget)
        VALUES ($1, $2, $3)
      `, [department.id, department.name, department.budget]);
    }

    for (const position of INITIAL_POSITIONS) {
      await client.query(`
        INSERT INTO positions (code, title, department_id, level, base_salary)
        SELECT $1, $2, id, $4, $5 FROM departments WHERE name = $3
      `, [position.id, position.title, position.department, position.level, position.baseSalary]);
    }

    for (const employee of INITIAL_EMPLOYEES) {
      await client.query(`
        INSERT INTO employees (
          nip, full_name, email, phone, gender, birth_date, address,
          department_id, position_id, join_date, status, emergency_contact,
          leave_quota, avatar
        )
        SELECT
          $1, $2, $3, $4, $5, $6::date, $7,
          d.id, p.id, $10::date, $11, $12::jsonb, $13::jsonb, $14
        FROM departments d
        LEFT JOIN positions p ON p.title = $9 AND p.department_id = d.id
        WHERE d.name = $8
      `, [
        employee.id, employee.name, employee.email, employee.phone, employee.gender,
        employee.birthDate, employee.address, employee.department, employee.position,
        employee.joinDate, employee.status, JSON.stringify(employee.emergencyContact),
        JSON.stringify(employee.leaveQuota), employee.avatar
      ]);
    }

    for (const department of INITIAL_DEPARTMENTS) {
      await client.query(`
        UPDATE departments d SET manager_id = e.id
        FROM employees e
        WHERE d.code = $1 AND e.full_name = $2
      `, [department.id, department.manager]);
    }
    for (const employee of INITIAL_EMPLOYEES) {
      if (employee.manager) {
        await client.query(`
          UPDATE employees e SET manager_id = manager.id
          FROM employees manager
          WHERE e.nip = $1 AND manager.full_name = $2
        `, [employee.id, employee.manager]);
      }
    }

    for (const attendance of INITIAL_ATTENDANCE) {
      await client.query(`
        INSERT INTO attendances (
          external_id, employee_id, date, check_in, check_out, status,
          verification_method, location
        )
        SELECT $1, e.id, $3::date, $4::time, $5::time, $6, $7, $8::jsonb
        FROM employees e WHERE e.nip = $2
      `, [
        attendance.id, attendance.employeeId, attendance.date,
        attendance.clockIn.includes(':') && !attendance.clockIn.startsWith('-') ? attendance.clockIn : null,
        attendance.clockOut.includes(':') && !attendance.clockOut.startsWith('-') ? attendance.clockOut : null,
        attendance.status, attendance.verifiedBy, JSON.stringify(attendance.location)
      ]);
    }

    for (const leave of INITIAL_LEAVES) {
      await client.query(`
        INSERT INTO leaves (
          external_id, employee_id, type, start_date, end_date, days_count,
          reason, status, reject_reason, attachment, applied_date
        )
        SELECT $1, e.id, $3, $4::date, $5::date, $6, $7, $8, $9, $10, $11::date
        FROM employees e WHERE e.nip = $2
      `, [
        leave.id, leave.employeeId, leave.type, leave.startDate, leave.endDate,
        leave.daysCount, leave.reason, leave.status, leave.rejectReason || null,
        leave.attachment || null, leave.appliedDate
      ]);
    }

    for (const payroll of INITIAL_PAYROLL) {
      await client.query(`
        INSERT INTO payrolls (
          external_id, employee_id, period, base_salary, allowance_transport,
          allowance_meal, overtime, deduction_tax, deduction_bpjs, net_salary,
          status, paid_date
        )
        SELECT $1, e.id, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::date
        FROM employees e WHERE e.nip = $2
      `, [
        payroll.id, payroll.employeeId, payroll.period, payroll.baseSalary,
        payroll.allowanceTransport, payroll.allowanceMeal, payroll.overtime,
        payroll.deductionTax, payroll.deductionBPJS, payroll.netSalary,
        payroll.status, payroll.paidDate || null
      ]);
    }

    for (const claim of INITIAL_CLAIMS) {
      await client.query(`
        INSERT INTO claims (
          external_id, employee_id, title, category, amount, date, notes,
          receipt, status, approved_amount
        )
        SELECT $1, e.id, $3, $4, $5, $6::date, $7, $8, $9, $10
        FROM employees e WHERE e.nip = $2
      `, [
        claim.id, claim.employeeId, claim.category, claim.category, claim.amount,
        claim.date, claim.description, claim.receipt, claim.status,
        claim.approvedAmount
      ]);
    }

    for (const [key, value] of Object.entries(INITIAL_SETTINGS)) {
      await client.query(`
        INSERT INTO settings (key, value) VALUES ($1, $2::jsonb)
        ON CONFLICT (key) DO NOTHING
      `, [key, JSON.stringify(value)]);
    }

    await client.query('COMMIT');
    console.log('Synthetic demo data seeded successfully.');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

try {
  await seedDemoData();
} finally {
  await pool.end();
}
