import { icon } from '../../utils/icons.js';

export function renderMobileAttendancePage() {
  return `
    <div class="mobile-app-container animate-fade-in">
      <header class="mobile-header">
        <div style="display: flex; align-items: center; gap: 10px;">
          <a href="#/m-home" style="font-size: 18px; color: var(--text-main); text-decoration: none; display: flex; align-items: center;">
            ${icon('chevronLeft', { size: 20 })}
          </a>
          <strong style="font-size: 16px;">Presensi</strong>
        </div>
      </header>
      <div class="mobile-body">
        <div class="card" style="padding: 24px; text-align: center;">
          <h3 class="card-title">Presensi belum terhubung</h3>
          <p class="card-desc">
            Pencatatan biometrik dan lokasi belum terhubung ke layanan yang memverifikasi data.
            Presensi tidak akan dicatat sampai integrasi tersebut tersedia.
          </p>
        </div>
      </div>
    </div>
  `;
}

export function initMobileAttendancePage() {}
