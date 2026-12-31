/**
 * Employees List Page (CRUD) with Clean SVG Icons
 */
import { store } from '../store.js';
import { formatDate } from '../utils/format.js';
import { renderPagination } from '../components/pagination.js';
import { showModal, showConfirmModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';
import { icon } from '../utils/icons.js';
import { escapeHtml, formatEmployeeAddress } from '../utils/address.js';

let currentPage = 1;
const PAGE_SIZE = 6;
let searchFilter = '';
let departmentFilter = '';
let statusFilter = '';

export function renderEmployeesPage() {
  const departments = store.getDepartments();

  return `
    <div class="employees-page animate-fade-in">
      <div class="page-header-row">
        <div class="page-title-wrap">
          <div class="eyebrow">Master Data Personil</div>
          <h1>Data Karyawan</h1>
          <p>Kelola seluruh profil, data kontrak, dan penempatan staf PT LVD Induction Indonesia.</p>
        </div>
        <div style="display: flex; gap: 10px;">
          <a href="#/employee-form" class="btn btn-primary">
            ${icon('userPlus', { size: 16 })} Tambah Karyawan Baru
          </a>
        </div>
      </div>

      <!-- Filters & Search Toolbar -->
      <div class="table-container">
        <div class="table-toolbar">
          <div class="table-filters">
            <div style="position: relative; width: 260px;">
              <span style="position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--text-muted); display: flex;">
                ${icon('search', { size: 15 })}
              </span>
              <input type="text" id="emp-search-input" class="form-control" style="height: 38px; padding-left: 36px;" placeholder="Cari nama, NIP, email..." value="${searchFilter}" />
            </div>

            <select id="emp-dept-filter" class="form-control" style="height: 38px; width: 200px;">
              <option value="">Semua Departemen</option>
              ${departments.map(d => `
                <option value="${d.name}" ${departmentFilter === d.name ? 'selected' : ''}>${d.name}</option>
              `).join('')}
            </select>

            <select id="emp-status-filter" class="form-control" style="height: 38px; width: 160px;">
              <option value="">Semua Status</option>
              <option value="Tetap" ${statusFilter === 'Tetap' ? 'selected' : ''}>Tetap</option>
              <option value="Kontrak" ${statusFilter === 'Kontrak' ? 'selected' : ''}>Kontrak</option>
              <option value="Probation" ${statusFilter === 'Probation' ? 'selected' : ''}>Probation</option>
            </select>

            <button type="button" id="emp-reset-filter" class="btn btn-secondary btn-sm" style="height: 38px;">
              ${icon('refresh', { size: 13 })} Reset Filter
            </button>
          </div>

          <div style="font-size: 13px; color: var(--text-muted);" id="emp-count-summary">
            Memuat data...
          </div>
        </div>

        <div class="table-responsive">
          <table class="data-table" id="emp-data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Karyawan</th>
                <th>Telepon</th>
                <th>Departemen</th>
                <th>Jabatan</th>
                <th>Tgl Masuk</th>
                <th>Status</th>
                <th style="text-align: right;">Aksi</th>
              </tr>
            </thead>
            <tbody id="emp-table-body">
              <!-- Dynamically populated -->
            </tbody>
          </table>
        </div>

        <div id="emp-pagination-container"></div>
      </div>
    </div>
  `;
}

function filterAndPaginateEmployees() {
  let list = store.getEmployees();

  // Search filter
  if (searchFilter) {
    const q = searchFilter.toLowerCase();
    list = list.filter(e => 
      e.name.toLowerCase().includes(q) ||
      e.id.toLowerCase().includes(q) ||
      e.email.toLowerCase().includes(q)
    );
  }

  // Department filter
  if (departmentFilter) {
    list = list.filter(e => e.department === departmentFilter);
  }

  // Status filter
  if (statusFilter) {
    list = list.filter(e => e.status === statusFilter);
  }

  const total = list.length;
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginatedList = list.slice(startIndex, startIndex + PAGE_SIZE);

  return { total, paginatedList };
}

function updateEmployeesTable() {
  const tbody = document.getElementById('emp-table-body');
  const countSummary = document.getElementById('emp-count-summary');
  const paginationContainer = document.getElementById('emp-pagination-container');

  if (!tbody) return;

  const { total, paginatedList } = filterAndPaginateEmployees();

  if (countSummary) {
    countSummary.innerHTML = `Total: <strong>${total}</strong> orang`;
  }

  if (paginatedList.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align: center; padding: 48px; color: var(--text-muted);">
          <div style="color: var(--text-subtle); margin-bottom: 8px;">
            ${icon('search', { size: 32 })}
          </div>
          <div>Tidak ada data karyawan yang cocok dengan kriteria filter.</div>
        </td>
      </tr>
    `;
    if (paginationContainer) paginationContainer.innerHTML = '';
    return;
  }

  tbody.innerHTML = paginatedList.map(emp => `
    <tr>
      <td style="font-family: monospace; font-weight: 700; color: var(--primary-700);">${emp.id}</td>
      <td>
        <div class="person-cell">
          <div class="person-avatar">${emp.avatar || 'EM'}</div>
          <div>
            <div class="person-name">${emp.name}</div>
            <div class="person-sub">${emp.email}</div>
          </div>
        </div>
      </td>
      <td style="font-size: 13px; color: var(--text-muted);">${emp.phone}</td>
      <td style="font-size: 13px; color: var(--text-muted); font-weight: 500;">${emp.department}</td>
      <td style="font-weight: 500;">${emp.position}</td>
      <td style="font-size: 13px;">${formatDate(emp.joinDate)}</td>
      <td>
        <span class="badge ${emp.status === 'Tetap' ? 'badge-success' : emp.status === 'Kontrak' ? 'badge-warning' : 'badge-neutral'}">
          <span class="badge-dot"></span>
          ${emp.status}
        </span>
      </td>
      <td style="text-align: right;">
        <div class="action-buttons" style="justify-content: flex-end; display: flex; gap: 6px;">
          <button class="action-btn view" title="Lihat Detail" data-view-id="${emp.id}">
            ${icon('eye', { size: 14 })}
          </button>
          <a href="#/employee-form?id=${emp.id}" class="action-btn edit" title="Edit Data">
            ${icon('edit', { size: 14 })}
          </a>
          <button class="action-btn delete" title="Hapus Karyawan" data-delete-id="${emp.id}" data-name="${emp.name}">
            ${icon('trash', { size: 14 })}
          </button>
        </div>
      </td>
    </tr>
  `).join('');

  // Attach button events
  tbody.querySelectorAll('[data-view-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      openEmployeeDetailModal(btn.dataset.viewId);
    });
  });

  tbody.querySelectorAll('[data-delete-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.deleteId;
      const name = btn.dataset.name;
      showConfirmModal({
        title: 'Hapus Data Karyawan',
        message: `Apakah Anda yakin ingin menghapus data <strong>${name} (${id})</strong>? Data yang dihapus akan dihapus secara permanen dari database.`,
        confirmText: 'Ya, Hapus Data',
        confirmClass: 'btn-danger',
        onConfirm: () => {
          store.deleteEmployee(id);
          showToast(`Karyawan ${name} berhasil dihapus dari database`, 'info');
          updateEmployeesTable();
        }
      });
    });
  });

  // Render pagination
  if (paginationContainer) {
    paginationContainer.innerHTML = '';
    const paginationEl = renderPagination({
      totalItems: total,
      currentPage,
      pageSize: PAGE_SIZE,
      onPageChange: (newPage) => {
        currentPage = newPage;
        updateEmployeesTable();
      }
    });
    paginationContainer.appendChild(paginationEl);
  }
}

function openEmployeeDetailModal(empId) {
  const emp = store.getEmployee(empId);
  if (!emp) return;

  const content = `
    <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 20px; padding-bottom: 16px; border-bottom: 1px solid var(--border-color);">
      <div style="width: 56px; height: 56px; border-radius: var(--radius-full); background: linear-gradient(135deg, var(--primary-600), var(--primary-800)); color: #fff; font-weight: 700; font-size: 20px; display: flex; align-items: center; justify-content: center;">
        ${emp.avatar || 'EM'}
      </div>
      <div>
        <h3 style="margin: 0; font-size: 18px; color: var(--text-main);">${emp.name}</h3>
        <div style="font-size: 13px; color: var(--text-muted);">${emp.position} &bull; ${emp.department}</div>
        <span class="badge ${emp.status === 'Tetap' ? 'badge-success' : 'badge-warning'}" style="margin-top: 6px;">
          ${emp.status}
        </span>
      </div>
    </div>

    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; font-size: 13px;">
      <div>
        <span style="color: var(--text-muted); display: block; margin-bottom: 2px;">Nomor Induk Pegawai (NIP)</span>
        <strong style="color: var(--text-main); font-family: monospace;">${emp.id}</strong>
      </div>
      <div>
        <span style="color: var(--text-muted); display: block; margin-bottom: 2px;">Email Korporat</span>
        <strong style="color: var(--text-main);">${emp.email}</strong>
      </div>
      <div>
        <span style="color: var(--text-muted); display: block; margin-bottom: 2px;">Nomor Telepon</span>
        <strong style="color: var(--text-main);">${emp.phone}</strong>
      </div>
      <div>
        <span style="color: var(--text-muted); display: block; margin-bottom: 2px;">Jenis Kelamin</span>
        <strong style="color: var(--text-main);">${emp.gender}</strong>
      </div>
      <div>
        <span style="color: var(--text-muted); display: block; margin-bottom: 2px;">Tanggal Masuk Kerja</span>
        <strong style="color: var(--text-main);">${formatDate(emp.joinDate)}</strong>
      </div>
      <div>
        <span style="color: var(--text-muted); display: block; margin-bottom: 2px;">Atasan Langsung</span>
        <strong style="color: var(--text-main);">${emp.manager || '-'}</strong>
      </div>
      <div style="grid-column: span 2;">
        <span style="color: var(--text-muted); display: block; margin-bottom: 2px;">Alamat Domisili</span>
        <strong style="color: var(--text-main);">${escapeHtml(formatEmployeeAddress(emp.address) || '-')}</strong>
      </div>
      <div style="grid-column: span 2; background: var(--gray-50); padding: 12px; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
        <span style="color: var(--text-muted); display: block; margin-bottom: 4px; font-weight: 600;">Kontak Darurat</span>
        <div style="color: var(--text-main);">
          <strong>${emp.emergencyContact?.name || '-'}</strong> (${emp.emergencyContact?.relation || '-'}) &mdash; 
          <span style="font-family: monospace;">${emp.emergencyContact?.phone || '-'}</span>
        </div>
      </div>
    </div>
  `;

  showModal({
    title: 'Detail Profil Karyawan',
    content,
    confirmText: 'Edit Karyawan',
    confirmClass: 'btn-primary',
    cancelText: 'Tutup',
    onConfirm: () => {
      window.location.hash = `#/employee-form?id=${emp.id}`;
    }
  });
}

export function initEmployeesPage() {
  // Read query params if any
  const hash = window.location.hash;
  if (hash.includes('?')) {
    const params = new URLSearchParams(hash.split('?')[1]);
    if (params.get('search')) {
      searchFilter = params.get('search');
    }
  }

  const searchInput = document.getElementById('emp-search-input');
  const deptFilter = document.getElementById('emp-dept-filter');
  const statFilter = document.getElementById('emp-status-filter');
  const resetBtn = document.getElementById('emp-reset-filter');

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchFilter = e.target.value;
      currentPage = 1;
      updateEmployeesTable();
    });
  }

  if (deptFilter) {
    deptFilter.addEventListener('change', (e) => {
      departmentFilter = e.target.value;
      currentPage = 1;
      updateEmployeesTable();
    });
  }

  if (statFilter) {
    statFilter.addEventListener('change', (e) => {
      statusFilter = e.target.value;
      currentPage = 1;
      updateEmployeesTable();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      searchFilter = '';
      departmentFilter = '';
      statusFilter = '';
      if (searchInput) searchInput.value = '';
      if (deptFilter) deptFilter.value = '';
      if (statFilter) statFilter.value = '';
      currentPage = 1;
      updateEmployeesTable();
    });
  }

  updateEmployeesTable();
}
