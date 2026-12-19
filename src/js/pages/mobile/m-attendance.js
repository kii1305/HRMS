/**
 * Mobile App - Presensi Absen (Face Recognition Scan View) with Clean SVG Icons
 */
import { store } from '../../store.js';
import { formatTime } from '../../utils/format.js';
import { showToast } from '../../components/toast.js';
import { icon } from '../../utils/icons.js';

export function renderMobileAttendancePage() {
  return `
    <div class="mobile-app-container animate-fade-in">
      <header class="mobile-header">
        <div style="display: flex; align-items: center; gap: 10px;">
          <a href="#/m-home" style="font-size: 18px; color: var(--text-main); text-decoration: none; display: flex; align-items: center;">
            ${icon('chevronLeft', { size: 20 })}
          </a>
          <strong style="font-size: 16px;">Presensi Face Recognition</strong>
        </div>
      </header>

      <div class="mobile-body">
        <!-- Face HUD Camera Simulator -->
        <div class="face-scan-hud">
          <div class="face-camera-sim">
            <div class="face-oval-frame" id="scan-oval-frame">
              <div class="scan-laser-line"></div>
              <div style="display: flex; align-items: center; justify-content: center; height: 100%;">
                ${icon('user', { size: 64, style: 'opacity: 0.35; color: #fff;' })}
              </div>
            </div>
          </div>

          <div class="face-hud-status" id="scan-hud-status">
            <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #22c55e;"></span>
            <span id="scan-status-text">Posisikan wajah Anda di dalam bingkai</span>
          </div>
        </div>

        <!-- Geotagging GPS Info Card -->
        <div class="card" style="padding: 16px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
            <strong style="font-size: 13px; color: var(--text-main);">Lokasi Presensi Geofencing</strong>
            <span class="badge badge-success text-xs">Dalam Radius</span>
          </div>
          <div style="font-size: 13px; color: var(--text-muted); line-height: 1.4;">
            <span style="display: inline-flex; align-items: center; gap: 4px; color: var(--text-main); font-weight: 500;">
              ${icon('mapPin', { size: 14, style: 'color: var(--primary-600);' })}
              PT LVD Induction Indonesia, Jababeka V, Cikarang
            </span><br/>
            <span style="font-size: 11px; color: var(--text-subtle);">Koordinat: -6.3157, 107.1352 &bull; Akurasi: 4 meter</span>
          </div>
        </div>

        <!-- Scanning Progress Bar (hidden by default) -->
        <div id="scan-progress-box" style="display: none; background: #fff; border-radius: var(--radius-lg); padding: 16px; border: 1px solid var(--border-color); text-align: center;">
          <div style="font-size: 13px; font-weight: 600; color: var(--text-main); margin-bottom: 8px;" id="scan-progress-label">
            Memverifikasi biometrik CNN...
          </div>
          <div style="width: 100%; height: 8px; background: var(--gray-200); border-radius: var(--radius-full); overflow: hidden;">
            <div id="scan-progress-bar" style="width: 0%; height: 100%; background: var(--primary-600); transition: width 0.3s;"></div>
          </div>
        </div>

        <!-- Action Button -->
        <button class="btn btn-primary btn-lg" id="btn-trigger-facescan" style="width: 100%; border-radius: var(--radius-xl); gap: 10px; display: flex; align-items: center; justify-content: center;">
          ${icon('camera', { size: 18 })}
          <span>Ambil Foto &amp; Verifikasi Wajah</span>
        </button>

        <p style="text-align: center; font-size: 11px; color: var(--text-subtle);">
          Sistem mencocokkan biometrik wajah Anda dengan model AI Convolutional Neural Network (CNN) perusahaan dan menyimpan data presensi ke database.
        </p>
      </div>
    </div>
  `;
}

export function initMobileAttendancePage() {
  const triggerBtn = document.getElementById('btn-trigger-facescan');
  const progressBox = document.getElementById('scan-progress-box');
  const progressBar = document.getElementById('scan-progress-bar');
  const statusText = document.getElementById('scan-status-text');

  if (triggerBtn) {
    triggerBtn.addEventListener('click', () => {
      triggerBtn.disabled = true;
      if (progressBox) progressBox.style.display = 'block';

      let progress = 0;
      const interval = setInterval(() => {
        progress += 25;
        if (progressBar) progressBar.style.width = `${progress}%`;
        if (statusText) statusText.textContent = `Menganalisa biometrik wajah... ${progress}%`;

        if (progress >= 100) {
          clearInterval(interval);
          if (statusText) statusText.textContent = `Wajah Terverifikasi (99.4% Match)`;

          // Record in store & real database
          const user = store.getCurrentUser() || { name: 'Demo Employee 001', id: 'EMP-001', department: 'Information Technology' };
          const now = new Date();
          const clockStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

          store.recordAttendance({
            employeeId: user.id || 'EMP-001',
            name: user.name,
            department: user.department || 'Operasional',
            checkIn: clockStr,
            clockIn: clockStr,
            checkOut: '--:--',
            clockOut: '--:--',
            status: 'Hadir',
            location: 'Lokasi kerja contoh (Mobile App)',
            verifiedBy: 'Face ID CNN Mobile'
          });

          showToast(`Clock In Berhasil tersimpan di Database! Waktu: ${formatTime(clockStr)}`, 'success', 4000);

          setTimeout(() => {
            window.location.hash = '#/m-home';
          }, 1200);
        }
      }, 400);
    });
  }
}
