/**
 * Sidebar Navigation Component with Clean Icon Utility
 */
import { store } from '../store.js';
import { icon } from '../utils/icons.js';

export function renderSidebar(currentPath = '#/dashboard') {
  const pendingLeaves = store.getLeaves().filter(l => l.status === 'Pending').length;
  const pendingClaims = store.getClaims().filter(c => c.status === 'Pending').length;

  const navItems = [
    {
      section: null,
      items: [
        { 
          path: '#/dashboard', 
          icon: icon('dashboard', { size: 18 }), 
          label: 'Dashboard' 
        }
      ]
    },
    {
      section: 'Master Data',
      items: [
        { 
          path: '#/employees', 
          icon: icon('users', { size: 18 }), 
          label: 'Data Karyawan' 
        },
        { 
          path: '#/departments', 
          icon: icon('building', { size: 18 }), 
          label: 'Departemen' 
        },
        { 
          path: '#/positions', 
          icon: icon('briefcase', { size: 18 }), 
          label: 'Jabatan' 
        }
      ]
    },
    {
      section: 'Manajemen SDM',
      items: [
        { 
          path: '#/attendance', 
          icon: icon('clock', { size: 18 }), 
          label: 'Kehadiran' 
        },
        { 
          path: '#/leaves', 
          icon: icon('calendar', { size: 18 }), 
          label: 'Pengajuan Cuti', 
          badge: pendingLeaves > 0 ? pendingLeaves : null 
        }
      ]
    },
    {
      section: 'Keuangan',
      items: [
        { 
          path: '#/payroll', 
          icon: icon('creditCard', { size: 18 }), 
          label: 'Penggajian' 
        },
        { 
          path: '#/claims', 
          icon: icon('receipt', { size: 18 }), 
          label: 'Klaim & Reimburse', 
          badge: pendingClaims > 0 ? pendingClaims : null 
        }
      ]
    },
    {
      section: 'Laporan',
      items: [
        { 
          path: '#/reports', 
          icon: icon('fileText', { size: 18 }), 
          label: 'Laporan Kehadiran' 
        }
      ]
    },
    {
      section: 'Sistem & Mobile',
      items: [
        { 
          path: '#/m-home', 
          icon: icon('smartphone', { size: 18 }), 
          label: 'Mode Mobile Karyawan' 
        },
        { 
          path: '#/settings', 
          icon: icon('settings', { size: 18 }), 
          label: 'Pengaturan' 
        },
        { 
          path: '#/login', 
          icon: icon('logOut', { size: 18 }), 
          label: 'Keluar', 
          isLogout: true 
        }
      ]
    }
  ];

  let navHtml = '';
  navItems.forEach(group => {
    if (group.section) {
      navHtml += `<div class="nav-section-title">${group.section}</div>`;
    }
    group.items.forEach(item => {
      const isActive = currentPath === item.path || (item.path !== '#/dashboard' && currentPath.startsWith(item.path));
      navHtml += `
        <a href="${item.path}" class="nav-item ${isActive ? 'active' : ''}" data-nav="${item.path}">
          <span class="nav-icon" aria-hidden="true">${item.icon}</span>
          <span>${item.label}</span>
          ${item.badge ? `<span class="nav-badge">${item.badge}</span>` : ''}
        </a>
      `;
    });
  });

  return `
    <aside class="sidebar" id="app-sidebar" aria-label="Sidebar navigation">
      <div class="sidebar-header">
        <a href="#/dashboard" class="brand-wrap">
          <img src="/lvd-logo.png" alt="LVD" style="width: 36px; height: 36px; object-fit: contain; filter: drop-shadow(0 2px 6px rgba(0, 144, 216, 0.35));" />
          <div class="brand-text">
            <h2>HRMS</h2>
            <span>Enterprise</span>
          </div>
        </a>
      </div>

      <nav class="sidebar-nav">
        ${navHtml}
      </nav>

      <div class="sidebar-footer">
        <div class="company-card">
          <img src="/lvd-logo.png" alt="LVD" style="width: 28px; height: 28px; object-fit: contain;" />
          <div>
            <strong style="color: #0f172a; font-size: 13px;">PT LVD</strong>
            <span style="display: block; font-size: 11px; color: #0284c7; font-weight: 600;">Induction Indonesia</span>
          </div>
        </div>
      </div>
    </aside>
    <div class="sidebar-backdrop" id="sidebar-backdrop"></div>
  `;
}

export function initSidebarEvents() {
  const sidebar = document.getElementById('app-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');

  if (backdrop && sidebar) {
    backdrop.addEventListener('click', () => {
      sidebar.classList.remove('mobile-open');
      backdrop.style.display = 'none';
    });
  }

  // Handle logout
  document.querySelectorAll('[data-nav="#/login"]').forEach(el => {
    el.addEventListener('click', () => {
      store.logout();
    });
  });
}
