/**
 * Topbar Component with Clean SVG Icons & Live Database Status
 */
import { store } from '../store.js';
import { icon } from '../utils/icons.js';

export function renderTopbar(breadcrumbTitle = 'Dashboard', breadcrumbSection = 'Overview') {
  const user = store.getCurrentUser() || { name: 'Admin', role: 'admin', title: 'HR Manager', avatar: 'AR' };
  const leaves = store.getLeaves().filter(l => l.status === 'Pending');

  return `
    <header class="topbar" id="app-topbar">
      <div class="topbar-left">
        <button class="menu-toggle-btn" id="mobile-menu-toggle" aria-label="Toggle navigation menu">
          ${icon('menu', { size: 18 })}
        </button>
        <div class="breadcrumb" aria-label="Breadcrumb">
          <span>${breadcrumbSection}</span>
          <span style="color: var(--text-subtle);">/</span>
          <span class="current">${breadcrumbTitle}</span>
        </div>
      </div>

      <div class="topbar-right">
        <!-- Live Database Indicator -->
        <div class="db-status-pill" id="topbar-db-status" title="Status koneksi engine database">
          <span class="pulse-dot"></span>
          <span id="db-status-label">${store.dbStatusText || 'Database: PostgreSQL Terhubung'}</span>
        </div>

        <div class="topbar-search">
          <span class="search-icon" aria-hidden="true">${icon('search', { size: 15 })}</span>
          <input type="search" id="global-search-input" placeholder="Cari karyawan, dokumen..." />
        </div>

        <!-- Notification Bell -->
        <div style="position: relative;">
          <button class="icon-btn" id="notif-bell-btn" aria-label="Notifikasi">
            ${icon('bell', { size: 18 })}
            ${leaves.length > 0 ? `<span class="badge-dot"></span>` : ''}
          </button>
          
          <div class="notification-dropdown" id="notification-dropdown">
            <div class="dropdown-header">
              <strong style="font-size: 14px; color: var(--text-main);">Notifikasi Pengajuan</strong>
              <span class="badge badge-primary text-xs">${leaves.length} Baru</span>
            </div>
            <div class="dropdown-list">
              ${leaves.length === 0 ? `
                <div style="padding: 24px; text-align: center; color: var(--text-muted); font-size: 13px;">
                  Tidak ada notifikasi cuti yang tertunda
                </div>
              ` : leaves.map(l => `
                <div class="notif-item unread" onclick="window.location.hash='#/leaves'">
                  <div style="color: var(--primary-600);">${icon('calendar', { size: 18 })}</div>
                  <div>
                    <div style="font-weight: 600; color: var(--text-main); font-size: 13px;">${l.name}</div>
                    <div style="color: var(--text-muted); font-size: 12px;">Mengajukan ${l.type} (${l.daysCount || l.days || 1} hari)</div>
                    <div style="color: var(--primary-600); font-size: 11px; margin-top: 2px; font-weight: 500;">Perlu persetujuan HR</div>
                  </div>
                </div>
              `).join('')}
            </div>
            <div style="padding: 10px 16px; text-align: center; background: var(--gray-50); border-top: 1px solid var(--border-color);">
              <a href="#/leaves" style="font-size: 12px; color: var(--primary-600); font-weight: 600;">Lihat Semua Pengajuan &rarr;</a>
            </div>
          </div>
        </div>

        <!-- User Chip -->
        <a href="#/settings" class="user-chip" title="Profil Admin">
          <div class="user-avatar">${user.avatar || 'AD'}</div>
          <div class="user-info">
            <span class="user-name">${user.name}</span>
            <span class="user-role">${user.title || (user.role === 'admin' ? 'HR Administrator' : 'Karyawan')}</span>
          </div>
        </a>
      </div>
    </header>
  `;
}

export function initTopbarEvents() {
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const sidebar = document.getElementById('app-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  const notifBtn = document.getElementById('notif-bell-btn');
  const notifDropdown = document.getElementById('notification-dropdown');

  if (toggleBtn && sidebar && backdrop) {
    toggleBtn.addEventListener('click', () => {
      sidebar.classList.toggle('mobile-open');
      backdrop.style.display = sidebar.classList.contains('mobile-open') ? 'block' : 'none';
    });
  }

  if (notifBtn && notifDropdown) {
    notifBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      notifDropdown.classList.toggle('active');
    });

    document.addEventListener('click', (e) => {
      if (!notifDropdown.contains(e.target) && e.target !== notifBtn) {
        notifDropdown.classList.remove('active');
      }
    });
  }

  // Subscribe to DB status changes
  store.on('db_status', (status) => {
    const label = document.getElementById('db-status-label');
    if (label) label.textContent = status.text;
  });

  // Global search quick navigation
  const searchInput = document.getElementById('global-search-input');
  if (searchInput) {
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && searchInput.value.trim()) {
        const query = encodeURIComponent(searchInput.value.trim());
        window.location.hash = `#/employees?search=${query}`;
      }
    });
  }
}
