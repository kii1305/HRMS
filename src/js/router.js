/**
 * Client-Side Router for HRMS Enterprise
 */
import { store } from './store.js';
import { renderSidebar, initSidebarEvents } from './components/sidebar.js';
import { renderTopbar, initTopbarEvents } from './components/topbar.js';
import { renderMobileNav } from './components/mobile-nav.js';

// Page Imports
import { renderLoginPage, initLoginPage } from './pages/login.js';
import { renderDashboardPage, initDashboardPage } from './pages/dashboard.js';
import { renderEmployeesPage, initEmployeesPage } from './pages/employees.js';
import { renderEmployeeFormPage, initEmployeeFormPage } from './pages/employee-form.js';
import { renderDepartmentsPage, initDepartmentsPage } from './pages/departments.js';
import { renderPositionsPage, initPositionsPage } from './pages/positions.js';
import { renderAttendancePage, initAttendancePage } from './pages/attendance.js';
import { renderLeavesPage, initLeavesPage } from './pages/leaves.js';
import { renderPayrollPage, initPayrollPage } from './pages/payroll.js';
import { renderClaimsPage, initClaimsPage } from './pages/claims.js';
import { renderReportsPage, initReportsPage } from './pages/reports.js';
import { renderSettingsPage, initSettingsPage } from './pages/settings.js';

// Mobile Pages
import { renderMobileHomePage, initMobileHomePage } from './pages/mobile/m-home.js';
import { renderMobileAttendancePage, initMobileAttendancePage } from './pages/mobile/m-attendance.js';
import { renderMobileLeavePage, initMobileLeavePage } from './pages/mobile/m-leave.js';
import { renderMobilePayslipPage, initMobilePayslipPage } from './pages/mobile/m-payslip.js';
import { renderMobileClaimsPage, initMobileClaimsPage } from './pages/mobile/m-claims.js';
import { renderMobileProfilePage, initMobileProfilePage } from './pages/mobile/m-profile.js';

const ROUTES = {
  // Auth
  '#/login': {
    render: renderLoginPage,
    init: initLoginPage,
    type: 'standalone',
    title: 'Login',
    section: 'Autentikasi'
  },
  // Web Admin Panel
  '#/dashboard': {
    render: renderDashboardPage,
    init: initDashboardPage,
    type: 'admin',
    title: 'Dashboard',
    section: 'Overview'
  },
  '#/employees': {
    render: renderEmployeesPage,
    init: initEmployeesPage,
    type: 'admin',
    title: 'Data Karyawan',
    section: 'Master Data'
  },
  '#/employee-form': {
    render: renderEmployeeFormPage,
    init: initEmployeeFormPage,
    type: 'admin',
    title: 'Formulir Karyawan',
    section: 'Master Data'
  },
  '#/departments': {
    render: renderDepartmentsPage,
    init: initDepartmentsPage,
    type: 'admin',
    title: 'Departemen',
    section: 'Master Data'
  },
  '#/positions': {
    render: renderPositionsPage,
    init: initPositionsPage,
    type: 'admin',
    title: 'Jabatan & Level',
    section: 'Master Data'
  },
  '#/attendance': {
    render: renderAttendancePage,
    init: initAttendancePage,
    type: 'admin',
    title: 'Kehadiran Realtime',
    section: 'Manajemen SDM'
  },
  '#/leaves': {
    render: renderLeavesPage,
    init: initLeavesPage,
    type: 'admin',
    title: 'Pengajuan Cuti & Izin',
    section: 'Manajemen SDM'
  },
  '#/payroll': {
    render: renderPayrollPage,
    init: initPayrollPage,
    type: 'admin',
    title: 'Penggajian (Payroll)',
    section: 'Keuangan'
  },
  '#/claims': {
    render: renderClaimsPage,
    init: initClaimsPage,
    type: 'admin',
    title: 'Klaim & Reimbursement',
    section: 'Keuangan'
  },
  '#/reports': {
    render: renderReportsPage,
    init: initReportsPage,
    type: 'admin',
    title: 'Laporan Kehadiran',
    section: 'Laporan'
  },
  '#/settings': {
    render: renderSettingsPage,
    init: initSettingsPage,
    type: 'admin',
    title: 'Pengaturan Sistem',
    section: 'Pengaturan'
  },
  // Mobile Pages
  '#/m-home': {
    render: renderMobileHomePage,
    init: initMobileHomePage,
    type: 'mobile',
    title: 'Home Karyawan'
  },
  '#/m-attendance': {
    render: renderMobileAttendancePage,
    init: initMobileAttendancePage,
    type: 'mobile',
    title: 'Presensi Face ID'
  },
  '#/m-leave': {
    render: renderMobileLeavePage,
    init: initMobileLeavePage,
    type: 'mobile',
    title: 'Pengajuan Cuti'
  },
  '#/m-payslip': {
    render: renderMobilePayslipPage,
    init: initMobilePayslipPage,
    type: 'mobile',
    title: 'Slip Gaji Digital'
  },
  '#/m-claims': {
    render: renderMobileClaimsPage,
    init: initMobileClaimsPage,
    type: 'mobile',
    title: 'Klaim Biaya'
  },
  '#/m-profile': {
    render: renderMobileProfilePage,
    init: initMobileProfilePage,
    type: 'mobile',
    title: 'Profil Karyawan'
  }
};

export function navigateTo(hash) {
  window.location.hash = hash;
}

export function handleRoute() {
  const currentUser = store.getCurrentUser();

  // If unauthenticated, redirect any protected route to login
  if (!currentUser && window.location.hash !== '#/login') {
    window.location.hash = '#/login';
    return;
  }

  const fullHash = window.location.hash || (currentUser ? '#/dashboard' : '#/login');
  const routeKey = fullHash.split('?')[0];

  const route = ROUTES[routeKey] || (currentUser ? ROUTES['#/dashboard'] : ROUTES['#/login']);
  const appRoot = document.getElementById('app');
  if (!appRoot) return;

  // Set document title
  document.title = `${route.title} — HRMS PT LVD Induction Indonesia`;

  if (route.type === 'standalone') {
    // Standalone page like Login
    appRoot.innerHTML = route.render();
    if (route.init) route.init();
    return;
  }

  if (route.type === 'mobile') {
    // Mobile View with bottom nav
    appRoot.innerHTML = `
      ${route.render()}
      ${renderMobileNav(routeKey)}
    `;
    if (route.init) route.init();
    return;
  }

  // Web Admin Layout Shell (Sidebar + Topbar + Content)
  appRoot.innerHTML = `
    <div class="app-shell">
      ${renderSidebar(routeKey)}
      <main class="main-panel">
        ${renderTopbar(route.title, route.section)}
        <div class="content-area" id="content-mount">
          ${route.render()}
        </div>
      </main>
    </div>
  `;

  initSidebarEvents();
  initTopbarEvents();
  if (route.init) route.init();
}

export function initRouter() {
  window.addEventListener('hashchange', handleRoute);
  handleRoute();
}
