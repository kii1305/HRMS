/**
 * Mobile App - Pengajuan Cuti & Riwayat with Clean SVG Icons
 */
import { store } from '../../store.js';
import { formatDate } from '../../utils/format.js';
import { showToast } from '../../components/toast.js';
import { icon } from '../../utils/icons.js';

export function renderMobileLeavePage() {
  const user = store.getCurrentUser() || {};
  const leaves = store.getLeaves().filter(l => l.employeeId === user.employeeId);
  const employee = user.employeeId ? store.getEmployee(user.employeeId) : null;
  const quota = employee?.leaveQuota || {};
  const approvedLeaves = leaves.filter(leave => leave.status === 'Approved');
  const usedDays = type => approvedLeaves
    .filter(leave => leave.type === type)
    .reduce((total, leave) => total + Number(leave.days || leave.daysCount || 0), 0);
  const remaining = (type, total) => Math.max(0, Number(total || 0) - usedDays(type));

  return `
    <div class="mobile-app-container animate-fade-in">
      <header class="mobile-header">
        <div style="display: flex; align-items: center; gap: 10px;">
          <a href="#/m-home" style="font-size: 18px; color: var(--text-main); text-decoration: none; display: flex; align-items: center;">
            ${icon('chevronLeft', { size: 20 })}
          </a>
          <strong style="font-size: 16px;">Pengajuan Cuti &amp; Izin</strong>
        </div>
      </header>

      <div class="mobile-body">
        <!-- Leave Quota Widget -->
        <div class="card" style="padding: 16px; background: linear-gradient(135deg, #1e3a5f, #0f172a); color: #fff;">
          <strong style="font-size: 13px; color: var(--primary-300); display: block; margin-bottom: 12px; text-transform: uppercase;">
          Sisa Kuota Cuti
          </strong>
          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; text-align: center;">
            <div style="background: rgba(255,255,255,0.08); padding: 10px; border-radius: var(--radius-md);">
              <div style="font-size: 20px; font-weight: 800; color: #fff;">${employee ? `${remaining('Cuti Tahunan', quota.annual)}/${quota.annual || 0}` : '—'}</div>
              <div style="font-size: 11px; color: #94a3b8; margin-top: 2px;">Cuti Tahunan</div>
            </div>
            <div style="background: rgba(255,255,255,0.08); padding: 10px; border-radius: var(--radius-md);">
              <div style="font-size: 20px; font-weight: 800; color: #fff;">${employee ? `${remaining('Izin Sakit', quota.sick)}/${quota.sick || 0}` : '—'}</div>
              <div style="font-size: 11px; color: #94a3b8; margin-top: 2px;">Cuti Sakit</div>
            </div>
            <div style="background: rgba(255,255,255,0.08); padding: 10px; border-radius: var(--radius-md);">
              <div style="font-size: 20px; font-weight: 800; color: #fff;">${employee ? `${remaining('Izin Khusus', quota.special)}/${quota.special || 0}` : '—'}</div>
              <div style="font-size: 11px; color: #94a3b8; margin-top: 2px;">Izin Khusus</div>
            </div>
          </div>
        </div>

        <!-- Form Pengajuan -->
        <div class="card" style="padding: 18px;">
          <h3 class="card-title" style="margin-bottom: 14px;">Formulir Pengajuan Baru</h3>
          <form id="m-leave-form">
            <div class="form-group">
              <label class="form-label">Jenis Cuti</label>
              <select id="m-leave-type" class="form-control" required>
                <option value="Cuti Tahunan">Cuti Tahunan</option>
                <option value="Izin Sakit">Izin Sakit (Surat Dokter)</option>
                <option value="Izin Pribadi">Izin Pribadi / Keperluan Mendesak</option>
              </select>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Tanggal Mulai</label>
                <input type="date" id="m-leave-start" class="form-control" value="${new Date().toISOString().split('T')[0]}" required />
              </div>
              <div class="form-group">
                <label class="form-label">Tanggal Selesai</label>
                <input type="date" id="m-leave-end" class="form-control" value="${new Date().toISOString().split('T')[0]}" required />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Alasan Pengajuan</label>
              <textarea id="m-leave-reason" class="form-control" rows="2" placeholder="Tuliskan keterangan keperluan..." required></textarea>
            </div>

            <button type="submit" class="btn btn-primary" style="width: 100%; height: 44px; display: flex; align-items: center; justify-content: center; gap: 8px;">
              ${icon('check', { size: 16 })}
              <span>Kirim Permohonan ke Database</span>
            </button>
          </form>
        </div>

        <!-- Riwayat Cuti Saya -->
        <div class="card" style="padding: 18px;">
          <h3 class="card-title" style="margin-bottom: 12px;">Riwayat Pengajuan Cuti Saya</h3>
          ${leaves.length === 0 ? `
            <div style="text-align: center; color: var(--text-muted); font-size: 13px; padding: 16px 0;">
              Belum ada riwayat permohonan cuti.
            </div>
          ` : `
            <div style="display: flex; flex-direction: column; gap: 10px;">
              ${leaves.map(l => `
                <div style="padding: 10px 12px; background: var(--gray-50); border: 1px solid var(--border-color); border-radius: var(--radius-md); display: flex; justify-content: space-between; align-items: center;">
                  <div>
                    <strong style="font-size: 13px; color: var(--text-main);">${l.type}</strong>
                    <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">
                      ${formatDate(l.startDate)} &mdash; ${formatDate(l.endDate)} (${l.days || l.daysCount || 1} hari)
                    </div>
                  </div>
                  <span class="badge ${l.status === 'Approved' ? 'badge-success' : l.status === 'Rejected' ? 'badge-danger' : 'badge-warning'}">
                    ${l.status}
                  </span>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    </div>
  `;
}

export function initMobileLeavePage() {
  const form = document.getElementById('m-leave-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const user = store.getCurrentUser() || {};
      if (!user.employeeId) {
        showToast('Akun belum terhubung ke data karyawan.', 'error');
        return;
      }
      const type = document.getElementById('m-leave-type').value;
      const startDate = document.getElementById('m-leave-start').value;
      const endDate = document.getElementById('m-leave-end').value;
      const reason = document.getElementById('m-leave-reason').value.trim();
      const daysCount = Math.floor((new Date(`${endDate}T00:00:00`) - new Date(`${startDate}T00:00:00`)) / 86400000) + 1;
      if (daysCount < 1) {
        showToast('Tanggal selesai harus sama atau setelah tanggal mulai.', 'error');
        return;
      }

      store.addLeave({
        employeeId: user.employeeId,
        name: user.name,
        type,
        startDate,
        endDate,
        daysCount,
        reason
      });

      showToast('Permohonan cuti Anda berhasil disimpan ke database!', 'success');
      const contentRoot = document.getElementById('content-mount');
      if (contentRoot) {
        contentRoot.innerHTML = renderMobileLeavePage();
        initMobileLeavePage();
      }
    });
  }
}
