/**
 * Mobile App - Home Page (Karyawan Self-Service) with Clean SVG Icons
 */
import { store } from '../../store.js';
import { formatDate } from '../../utils/format.js';
import { icon } from '../../utils/icons.js';

let timerInterval = null;

export function renderMobileHomePage() {
  const user = store.getCurrentUser() || {};
  const settings = store.getSettings();
  const workingHours = settings.workingHours || {};

  return `
    <div class="mobile-app-container animate-fade-in">
      <!-- Mobile Top Bar -->
      <header class="mobile-header">
        <div class="mobile-brand">
          <img src="/lvd-logo.png" alt="LVD" style="width: 28px; height: 28px; object-fit: contain;" />
          <span>HRMS Mobile</span>
          <span class="badge-tag">Karyawan</span>
        </div>
        <div style="display: flex; gap: 8px;">
          <a href="#/dashboard" class="btn btn-secondary btn-sm" style="font-size: 11px; padding: 4px 10px; display: flex; align-items: center; gap: 6px;" title="Buka Mode Admin Web">
            ${icon('laptop', { size: 14 })} Web HR
          </a>
        </div>
      </header>

      <div class="mobile-body">
        <!-- Greeting Card -->
        <div class="mobile-greeting-card">
          <div class="greeting-text">
            <span style="font-size: 12px; color: var(--primary-300); font-weight: 600; text-transform: uppercase;">Selamat Datang,</span>
            <h2>${user.name || user.email || ''}</h2>
            <p>${user.title || user.role || ''}${user.department ? ` &bull; ${user.department}` : ''}</p>
          </div>
          <div style="width: 50px; height: 50px; border-radius: 50%; background: linear-gradient(135deg, var(--primary-500), var(--info-500)); color: #fff; font-size: 18px; font-weight: 800; display: flex; align-items: center; justify-content: center; box-shadow: var(--shadow-md);">
            ${user.avatar || 'AP'}
          </div>
        </div>

        <!-- Clock In Widget -->
        <div class="mobile-punch-card">
          <div class="punch-date" id="m-live-date">${formatDate(new Date(), true)}</div>
          <div class="punch-timer" id="m-live-clock">00:00:00</div>

          <a href="#/m-attendance" class="punch-big-btn" id="m-btn-punch-action">
            <div style="color: #fff; margin-bottom: 2px;">
              ${icon('camera', { size: 28 })}
            </div>
            <strong style="font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em;">BUKA HALAMAN PRESENSI</strong>
            <span style="font-size: 10px; opacity: 0.9;">Buka halaman presensi</span>
          </a>

          <div class="punch-location-info" style="display: flex; align-items: center; justify-content: center; gap: 6px;">
            <span style="color: var(--primary-600);">${icon('mapPin', { size: 14 })}</span>
            <span>${settings.companyAddress || 'Lokasi kerja belum diatur di database.'}</span>
          </div>
        </div>

        <!-- Quick 4-Grid Menu -->
        <div class="mobile-action-grid">
          <a href="#/m-attendance" class="mobile-action-item">
            <div class="action-item-icon" style="background: var(--primary-50); color: var(--primary-600);">
              ${icon('clock', { size: 20 })}
            </div>
            <span>Presensi</span>
          </a>
          <a href="#/m-leave" class="mobile-action-item">
            <div class="action-item-icon" style="background: var(--warning-50); color: var(--warning-600);">
              ${icon('calendar', { size: 20 })}
            </div>
            <span>Cuti</span>
          </a>
          <a href="#/m-payslip" class="mobile-action-item">
            <div class="action-item-icon" style="background: var(--success-50); color: var(--success-600);">
              ${icon('creditCard', { size: 20 })}
            </div>
            <span>Slip Gaji</span>
          </a>
          <a href="#/m-claims" class="mobile-action-item">
            <div class="action-item-icon" style="background: var(--info-50); color: var(--info-600);">
              ${icon('receipt', { size: 20 })}
            </div>
            <span>Klaim</span>
          </a>
        </div>

        <!-- Shift Schedule Preview -->
        <div class="card" style="padding: 18px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
            <strong style="font-size: 14px; color: var(--text-main);">Jadwal Shift Minggu Ini</strong>
            <span class="badge badge-neutral text-xs">${workingHours.workDays || 'Jadwal belum diatur'}</span>
          </div>
          <div style="display: flex; flex-direction: column; gap: 8px; font-size: 12px;">
            <div style="display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px dashed var(--border-color);">
              <span style="color: var(--text-muted);">Senin - Jumat</span>
              <strong style="color: var(--text-main);">${workingHours.shiftMorning || 'Belum diatur'}</strong>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 6px 0;">
              <span style="color: var(--text-muted);">Shift sore / malam</span>
              <strong style="color: var(--text-main);">${workingHours.shiftEvening || workingHours.shiftNight || 'Belum diatur'}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function initMobileHomePage() {
  const clockEl = document.getElementById('m-live-clock');
  const dateEl = document.getElementById('m-live-date');

  function updateClock() {
    const now = new Date();
    if (clockEl) {
      const h = String(now.getHours()).padStart(2, '0');
      const m = String(now.getMinutes()).padStart(2, '0');
      const s = String(now.getSeconds()).padStart(2, '0');
      clockEl.textContent = `${h}:${m}:${s}`;
    }
  }

  updateClock();
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(updateClock, 1000);
}
