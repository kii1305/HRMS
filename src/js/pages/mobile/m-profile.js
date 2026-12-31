/**
 * Mobile App - Profil Karyawan with Clean SVG Icons
 */
import { store } from '../../store.js';
import { formatDate } from '../../utils/format.js';
import { showToast } from '../../components/toast.js';
import { icon } from '../../utils/icons.js';

export function renderMobileProfilePage() {
  const user = store.getCurrentUser() || {};
  const emp = user.employeeId ? store.getEmployee(user.employeeId) : null;

  return `
    <div class="mobile-app-container animate-fade-in">
      <header class="mobile-header">
        <div style="display: flex; align-items: center; gap: 10px;">
          <a href="#/m-home" style="font-size: 18px; color: var(--text-main); text-decoration: none; display: flex; align-items: center;">
            ${icon('chevronLeft', { size: 20 })}
          </a>
          <strong style="font-size: 16px;">Profil Saya</strong>
        </div>
      </header>

      <div class="mobile-body">
        <!-- Profile Header Card -->
        <div class="card" style="padding: 24px; text-align: center;">
          <div style="width: 80px; height: 80px; border-radius: 50%; background: linear-gradient(135deg, var(--primary-600), var(--info-600)); color: #fff; font-size: 28px; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; box-shadow: var(--shadow-lg); margin-bottom: 12px;">
            ${emp?.avatar || user.avatar || '?'}
          </div>
          <h2 style="font-size: 18px; color: var(--text-main); margin-bottom: 4px;">${emp?.name || user.name || ''}</h2>
          <div style="font-size: 12px; color: var(--primary-700); font-weight: 600; font-family: monospace;">${emp?.id || user.employeeId || ''}</div>
          <div style="font-size: 13px; color: var(--text-muted); margin-top: 4px;">${emp ? `${emp.position || ''}${emp.department ? ` • ${emp.department}` : ''}` : user.role || ''}</div>
          ${emp ? `<span class="badge badge-success" style="margin-top: 8px;"><span class="badge-dot"></span>Karyawan ${emp.status}</span>` : '<p class="card-desc">Akun ini belum ditautkan ke profil karyawan.</p>'}
        </div>

        <!-- Info List Card -->
        <div class="card" style="padding: 16px;">
          <strong style="font-size: 13px; color: var(--text-main); display: block; margin-bottom: 12px;">Data Kepegawaian</strong>
          <div style="display: flex; flex-direction: column; gap: 10px; font-size: 13px;">
            <div style="display: flex; justify-content: space-between; border-bottom: 1px dashed var(--border-color); padding-bottom: 8px;">
              <span style="color: var(--text-muted);">Email Kantor:</span>
              <strong style="color: var(--text-main);">${emp?.email || user.email || '—'}</strong>
            </div>
            <div style="display: flex; justify-content: space-between; border-bottom: 1px dashed var(--border-color); padding-bottom: 8px;">
              <span style="color: var(--text-muted);">Nomor Telepon:</span>
              <strong style="color: var(--text-main);">${emp?.phone || '—'}</strong>
            </div>
            <div style="display: flex; justify-content: space-between; border-bottom: 1px dashed var(--border-color); padding-bottom: 8px;">
              <span style="color: var(--text-muted);">Tanggal Bergabung:</span>
              <strong style="color: var(--text-main);">${emp?.joinDate ? formatDate(emp.joinDate) : '—'}</strong>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span style="color: var(--text-muted);">Perusahaan:</span>
              <strong style="color: var(--text-main);">PT LVD Induction Indonesia</strong>
            </div>
          </div>
        </div>

        <!-- Actions List -->
        <div class="card" style="padding: 8px;">
          <a href="#/dashboard" style="display: flex; align-items: center; justify-content: space-between; padding: 12px; border-bottom: 1px solid var(--border-subtle); color: var(--primary-700); text-decoration: none;">
            <div style="display: flex; align-items: center; gap: 10px;">
              <span style="color: var(--primary-700);">${icon('laptop', { size: 16 })}</span>
              <span style="font-size: 13px; font-weight: 600;">Beralih ke Web Admin Dashboard</span>
            </div>
            <span style="color: var(--text-subtle);">${icon('chevronRight', { size: 14 })}</span>
          </a>

          <a href="#/login" id="btn-mobile-logout" style="display: flex; align-items: center; justify-content: space-between; padding: 12px; color: var(--danger-600); text-decoration: none;">
            <div style="display: flex; align-items: center; gap: 10px;">
              <span style="color: var(--danger-600);">${icon('logOut', { size: 16 })}</span>
              <span style="font-size: 13px; font-weight: 600;">Keluar dari Aplikasi</span>
            </div>
            <span style="color: var(--text-subtle);">${icon('chevronRight', { size: 14 })}</span>
          </a>
        </div>
      </div>
    </div>
  `;
}

export function initMobileProfilePage() {
  const logoutBtn = document.getElementById('btn-mobile-logout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      store.logout();
      showToast('Anda telah berhasil keluar', 'info');
    });
  }
}
