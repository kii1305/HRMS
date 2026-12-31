/**
 * Reactive data cache synchronized from the PostgreSQL-backed API (/api/v1)
 */
import { api } from './services/api.js';

const STORAGE_KEYS = {
  EMPLOYEES: 'hrms_employees',
  DEPARTMENTS: 'hrms_departments',
  POSITIONS: 'hrms_positions',
  ATTENDANCE: 'hrms_attendance',
  LEAVES: 'hrms_leaves',
  PAYROLL: 'hrms_payroll',
  CLAIMS: 'hrms_claims',
  SETTINGS: 'hrms_settings',
  CURRENT_USER: 'hrms_current_user'
};

class Store {
  constructor() {
    this.listeners = {};
    this.isDbConnected = false;
    this.dbStatusText = 'Menghubungkan Database...';
    this.init();
    this.ready = this.getCurrentUser() ? this.syncWithDatabase() : Promise.resolve();
  }

  init() {
    for (const key of Object.values(STORAGE_KEYS)) {
      if (key !== STORAGE_KEYS.CURRENT_USER) localStorage.removeItem(key);
    }

    const currentUser = this.getCurrentUser();
    if (currentUser?.authSource !== 'database') {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  }

  /**
   * Sync all state with the backend database
   */
  async syncWithDatabase() {
    try {
      const syncData = await api.syncAll();
      if (!syncData || typeof syncData !== 'object') {
        throw new Error('Respons sinkronisasi database tidak valid.');
      }
      const collections = {
        [STORAGE_KEYS.EMPLOYEES]: syncData.employees,
        [STORAGE_KEYS.DEPARTMENTS]: syncData.departments,
        [STORAGE_KEYS.POSITIONS]: syncData.positions,
        [STORAGE_KEYS.ATTENDANCE]: syncData.attendance,
        [STORAGE_KEYS.LEAVES]: syncData.leaves,
        [STORAGE_KEYS.PAYROLL]: syncData.payroll,
        [STORAGE_KEYS.CLAIMS]: syncData.claims
      };
      for (const [key, records] of Object.entries(collections)) {
        this.setLocal(key, Array.isArray(records) ? records : []);
      }
      this.setLocal(
        STORAGE_KEYS.SETTINGS,
        syncData.settings && typeof syncData.settings === 'object' ? syncData.settings : {}
      );

      this.isDbConnected = true;
      this.dbStatusText = 'Database: PostgreSQL Terhubung (Live)';
      this.emit('db_status', { connected: true, text: this.dbStatusText });
      console.log('✅ Synchronized state with PostgreSQL database successfully.');
    } catch (err) {
      console.error('Database synchronization failed:', err.message);
      this.isDbConnected = false;
      this.dbStatusText = 'Database tidak dapat dimuat';
      this.emit('db_status', { connected: false, text: this.dbStatusText });
    }
  }

  get(key) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error(`Error reading ${key} from storage`, e);
      return null;
    }
  }

  setLocal(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
      this.emit(key, val);
    } catch (e) {
      console.error(`Error writing ${key} to storage`, e);
    }
  }

  on(event, callback) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(callback);
    return () => {
      this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
    };
  }

  emit(event, payload) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(cb => cb(payload));
    }
  }

  // ─── Current User & Auth ───
  getCurrentUser() {
    return this.get(STORAGE_KEYS.CURRENT_USER);
  }

  setCurrentUser(user) {
    this.setLocal(STORAGE_KEYS.CURRENT_USER, user);
  }

  logout() {
    api.logout().catch(e => console.warn('Logout request failed:', e.message));
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    this.emit(STORAGE_KEYS.CURRENT_USER, null);
  }

  // ─── Employees ───
  getEmployees() {
    return this.get(STORAGE_KEYS.EMPLOYEES) || [];
  }

  getEmployee(id) {
    return this.getEmployees().find(emp => emp.id === id);
  }

  addEmployee(employee) {
    const list = this.getEmployees();
    const newId = `EMP-${String(list.length + 1).padStart(3, '0')}`;
    const newRecord = {
      id: newId,
      avatar: (employee.name || 'EM').split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase(),
      leaveQuota: { annual: 12, sick: 14, special: 3 },
      ...employee
    };
    list.unshift(newRecord);
    this.setLocal(STORAGE_KEYS.EMPLOYEES, list);

    // Persist asynchronously to the backend database
    api.createEmployee(newRecord).catch(e => console.warn('DB async insert error:', e.message));

    return newRecord;
  }

  updateEmployee(id, updatedFields) {
    const list = this.getEmployees();
    const index = list.findIndex(emp => emp.id === id);
    if (index !== -1) {
      list[index] = { ...list[index], ...updatedFields };
      this.setLocal(STORAGE_KEYS.EMPLOYEES, list);

      // Persist asynchronously to the backend database
      api.updateEmployee(id, list[index]).catch(e => console.warn('DB async update error:', e.message));

      return list[index];
    }
    return null;
  }

  deleteEmployee(id) {
    let list = this.getEmployees();
    list = list.filter(emp => emp.id !== id);
    this.setLocal(STORAGE_KEYS.EMPLOYEES, list);

    // Persist asynchronously to the backend database
    api.deleteEmployee(id).catch(e => console.warn('DB async delete error:', e.message));

    return true;
  }

  // ─── Departments ───
  getDepartments() {
    return this.get(STORAGE_KEYS.DEPARTMENTS) || [];
  }

  addDepartment(dept) {
    const list = this.getDepartments();
    const newDept = {
      id: `DEP${String(list.length + 1).padStart(3, '0')}`,
      employeeCount: 0,
      ...dept
    };
    list.push(newDept);
    this.setLocal(STORAGE_KEYS.DEPARTMENTS, list);

    // Async persist
    api.createDepartment(newDept).catch(e => console.warn('DB async error:', e.message));

    return newDept;
  }

  updateDepartment(id, updatedFields) {
    const list = this.getDepartments();
    const index = list.findIndex(d => d.id === id);
    if (index !== -1) {
      list[index] = { ...list[index], ...updatedFields };
      this.setLocal(STORAGE_KEYS.DEPARTMENTS, list);

      // Async persist
      api.updateDepartment(id, list[index]).catch(e => console.warn('DB async error:', e.message));

      return list[index];
    }
    return null;
  }

  deleteDepartment(id) {
    let list = this.getDepartments();
    list = list.filter(d => d.id !== id);
    this.setLocal(STORAGE_KEYS.DEPARTMENTS, list);

    // Async persist
    api.deleteDepartment(id).catch(e => console.warn('DB async error:', e.message));

    return true;
  }

  // ─── Positions ───
  getPositions() {
    return this.get(STORAGE_KEYS.POSITIONS) || [];
  }

  addPosition(pos) {
    const list = this.getPositions();
    const newPos = {
      id: `POS${String(list.length + 1).padStart(3, '0')}`,
      ...pos
    };
    list.push(newPos);
    this.setLocal(STORAGE_KEYS.POSITIONS, list);

    // Async persist
    api.createPosition(newPos).catch(e => console.warn('DB async error:', e.message));

    return newPos;
  }

  deletePosition(id) {
    let list = this.getPositions();
    list = list.filter(p => p.id !== id);
    this.setLocal(STORAGE_KEYS.POSITIONS, list);

    // Async persist
    api.deletePosition(id).catch(e => console.warn('DB async error:', e.message));

    return true;
  }

  // ─── Attendance ───
  getAttendance() {
    return this.get(STORAGE_KEYS.ATTENDANCE) || [];
  }

  recordAttendance(record) {
    const list = this.getAttendance();
    const newRecord = {
      id: `ATT${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      verifiedBy: 'Face ID CNN',
      ...record
    };
    list.unshift(newRecord);
    this.setLocal(STORAGE_KEYS.ATTENDANCE, list);

    // Async persist
    api.recordAttendance(newRecord).catch(e => console.warn('DB async error:', e.message));

    return newRecord;
  }

  // ─── Leaves ───
  getLeaves() {
    return this.get(STORAGE_KEYS.LEAVES) || [];
  }

  addLeave(leave) {
    const list = this.getLeaves();
    const newLeave = {
      id: `LEV${String(list.length + 1).padStart(3, '0')}`,
      status: 'Pending',
      appliedDate: new Date().toISOString().split('T')[0],
      ...leave
    };
    list.unshift(newLeave);
    this.setLocal(STORAGE_KEYS.LEAVES, list);

    // Async persist
    api.createLeave(newLeave).catch(e => console.warn('DB async error:', e.message));

    return newLeave;
  }

  updateLeaveStatus(id, status, rejectReason = null) {
    const list = this.getLeaves();
    const index = list.findIndex(l => l.id === id);
    if (index !== -1) {
      list[index].status = status;
      if (rejectReason) list[index].rejectReason = rejectReason;
      this.setLocal(STORAGE_KEYS.LEAVES, list);

      // Async persist
      api.updateLeaveStatus(id, status, rejectReason).catch(e => console.warn('DB async error:', e.message));

      return list[index];
    }
    return null;
  }

  // ─── Payroll ───
  getPayroll() {
    return this.get(STORAGE_KEYS.PAYROLL) || [];
  }

  getPayrollById(id) {
    return this.getPayroll().find(p => p.id === id);
  }

  async generatePayroll(period) {
    const result = await api.generatePayroll(period);
    await this.syncWithDatabase();
    return result?.count || 0;
  }

  // ─── Claims ───
  getClaims() {
    return this.get(STORAGE_KEYS.CLAIMS) || [];
  }

  addClaim(claim) {
    const list = this.getClaims();
    const newClaim = {
      id: `CLM${String(list.length + 1).padStart(3, '0')}`,
      status: 'Pending',
      date: new Date().toISOString().split('T')[0],
      ...claim
    };
    list.unshift(newClaim);
    this.setLocal(STORAGE_KEYS.CLAIMS, list);

    // Async persist
    api.createClaim(newClaim).catch(e => console.warn('DB async error:', e.message));

    return newClaim;
  }

  updateClaimStatus(id, status, approvedAmount = null) {
    const list = this.getClaims();
    const index = list.findIndex(c => c.id === id);
    if (index !== -1) {
      list[index].status = status;
      if (approvedAmount !== null) list[index].approvedAmount = approvedAmount;
      this.setLocal(STORAGE_KEYS.CLAIMS, list);

      // Async persist
      api.updateClaimStatus(id, status, approvedAmount).catch(e => console.warn('DB async error:', e.message));

      return list[index];
    }
    return null;
  }

  // ─── Settings ───
  getSettings() {
    return this.get(STORAGE_KEYS.SETTINGS) || {};
  }

  updateSettings(newSettings) {
    const current = this.getSettings();
    const updated = { ...current, ...newSettings };
    this.setLocal(STORAGE_KEYS.SETTINGS, updated);

    // Async persist
    api.updateSettings(updated).catch(e => console.warn('DB async error:', e.message));

    return updated;
  }
}

export const store = new Store();
