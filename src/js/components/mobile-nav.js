/**
 * Mobile Bottom Tab Bar Component with Clean SVG Icons
 */
import { icon } from '../utils/icons.js';

export function renderMobileNav(currentPath = '#/m-home') {
  const tabs = [
    { path: '#/m-home', icon: icon('home', { size: 19 }), label: 'Home' },
    { path: '#/m-attendance', icon: icon('clock', { size: 19 }), label: 'Presensi' },
    { path: '#/m-leave', icon: icon('calendar', { size: 19 }), label: 'Cuti' },
    { path: '#/m-payslip', icon: icon('creditCard', { size: 19 }), label: 'Gaji' },
    { path: '#/m-claims', icon: icon('receipt', { size: 19 }), label: 'Klaim' },
    { path: '#/m-profile', icon: icon('user', { size: 19 }), label: 'Profil' }
  ];

  const tabsHtml = tabs.map(tab => {
    const isActive = currentPath === tab.path;
    return `
      <a href="${tab.path}" class="bottom-tab-item ${isActive ? 'active' : ''}">
        <span class="tab-icon">${tab.icon}</span>
        <span>${tab.label}</span>
      </a>
    `;
  }).join('');

  return `
    <nav class="bottom-nav" aria-label="Mobile Navigation">
      ${tabsHtml}
    </nav>
  `;
}
