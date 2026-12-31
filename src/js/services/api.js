/**
 * Async API Client Service for HRMS Enterprise
 * Communicates with the PostgreSQL-backed REST API (/api/v1)
 */

const API_ORIGIN = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const API_BASE = `${API_ORIGIN}/api/v1`;

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  };

  if (config.body && typeof config.body === 'object' && !(config.body instanceof FormData)) {
    config.body = JSON.stringify(config.body);
  }

  try {
    const res = await fetch(url, config);
    const result = await res.json();
    if (!res.ok) {
      throw new Error(result.message || `HTTP Error ${res.status}`);
    }
    return result.data;
  } catch (error) {
    console.warn(`[API Client] Error on ${options.method || 'GET'} ${url}:`, error.message);
    throw error;
  }
}

export const api = {
  // System Health
  async getHealth() {
    return request('/health');
  },

  // Full Initial Sync from Database
  async syncAll() {
    return request('/sync');
  },

  // Indonesian administrative regions
  async getRegions(level, parentCode = '') {
    const endpoint = level === 'provinces'
      ? '/regions/provinces'
      : `/regions/${encodeURIComponent(level)}/${encodeURIComponent(parentCode)}`;
    return request(endpoint);
  },

  // Authentication
  async login(email, password) {
    return request('/auth/login', {
      method: 'POST',
      body: { email, password }
    });
  },
  async logout() {
    return request('/auth/logout', { method: 'POST' });
  },

  // Employees
  async getEmployees() {
    return request('/employees');
  },
  async getEmployeeById(id) {
    return request(`/employees/${id}`);
  },
  async createEmployee(employee) {
    return request('/employees', {
      method: 'POST',
      body: employee
    });
  },
  async updateEmployee(id, employee) {
    return request(`/employees/${id}`, {
      method: 'PUT',
      body: employee
    });
  },
  async deleteEmployee(id) {
    return request(`/employees/${id}`, {
      method: 'DELETE'
    });
  },

  // Departments
  async getDepartments() {
    return request('/departments');
  },
  async createDepartment(dept) {
    return request('/departments', {
      method: 'POST',
      body: dept
    });
  },
  async updateDepartment(id, dept) {
    return request(`/departments/${id}`, {
      method: 'PUT',
      body: dept
    });
  },
  async deleteDepartment(id) {
    return request(`/departments/${id}`, {
      method: 'DELETE'
    });
  },

  // Positions
  async getPositions() {
    return request('/positions');
  },
  async createPosition(pos) {
    return request('/positions', {
      method: 'POST',
      body: pos
    });
  },
  async deletePosition(id) {
    return request(`/positions/${id}`, {
      method: 'DELETE'
    });
  },

  // Attendance
  async getAttendance() {
    return request('/attendance');
  },
  async recordAttendance(record) {
    return request('/attendance', {
      method: 'POST',
      body: record
    });
  },

  // Leaves
  async getLeaves() {
    return request('/leaves');
  },
  async createLeave(leave) {
    return request('/leaves', {
      method: 'POST',
      body: leave
    });
  },
  async updateLeaveStatus(id, status, rejectReason = null) {
    return request(`/leaves/${id}/status`, {
      method: 'PUT',
      body: { status, rejectReason }
    });
  },

  // Payroll
  async getPayroll() {
    return request('/payroll');
  },
  async generatePayroll(period) {
    return request('/payroll/generate', {
      method: 'POST',
      body: { period }
    });
  },

  // Claims
  async getClaims() {
    return request('/claims');
  },
  async createClaim(claim) {
    return request('/claims', {
      method: 'POST',
      body: claim
    });
  },
  async updateClaimStatus(id, status, approvedAmount = null) {
    return request(`/claims/${id}/status`, {
      method: 'PUT',
      body: { status, approvedAmount }
    });
  },

  // Settings
  async getSettings() {
    return request('/settings');
  },
  async updateSettings(settings) {
    return request('/settings', {
      method: 'PUT',
      body: settings
    });
  }
};

export default api;
