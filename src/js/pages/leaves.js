/**
 * Leave & Absence Management (Approval Workflow) with Clean SVG Icons
 */
import { store } from '../store.js';
import { formatDate } from '../utils/format.js';
import { showModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';
import { icon } from '../utils/icons.js';

let activeTab = 'Pending';

export function renderLeavesPage() {
  const leaves = store.getLeaves();
  const pendingCount = leaves.filter(l => l.status === 'Pending').length;
  const approvedCount = leaves.filter(l => l.status === 'Approved').length;
  const rejectedCount = leaves.filter(l => l.status === 'Rejected').length;

  const filteredLeaves = activeTab === 'Semua' 
    ? leaves 
    : leaves.filter(l => l.status === activeTab);

  return `
    <div class="leaves-page animate-fade-in">
      <div class="page-header-row">
        <div class="page-title-wrap">
          <div class="eyebrow">Manajemen Ketidakhadiran</div>
          <h1>Pengajuan Cuti & Izin</h1>
          <p>Alur verifikasi dan persetujuan hak cuti tahunan, cuti sakit, dan permohonan izin karyawan.</p>
        </div>
        <button class="btn btn-primary" id="btn-add-leave-modal">
          ${icon('plus', { size: 15 })} Ajukan Cuti Karyawan
        </button>
      </div>

      <!-- Tabs Navigation -->
      <div class="tabs-nav">
        <button class="tab-btn ${activeTab === 'Pending' ? 'active' : ''}" data-leave-tab="Pending">
          Menunggu Review (${pendingCount})
        </button>
        <button class="tab-btn ${activeTab === 'Approved' ? 'active' : ''}" data-leave-tab="Approved">
          Disetujui (${approvedCount})
        </button>
        <button class="tab-btn ${activeTab === 'Rejected' ? 'active' : ''}" data-leave-tab="Rejected">
          Ditolak (${rejectedCount})
        </button>
        <button class="tab-btn ${activeTab === 'Semua' ? 'active' : ''}" data-leave-tab="Semua">
          Semua Riwayat (${leaves.length})
        </button>
      </div>

      <!-- Leave Requests Cards List -->
      ${filteredLeaves.length === 0 ? `
        <div class="card" style="text-align: center; padding: 48px 24px; color: var(--text-muted);">
          <div style="color: var(--text-subtle); margin-bottom: 8px;">
            ${icon('calendarCheck', { size: 36 })}
          </div>
          <div style="font-size: 15px; font-weight: 600; color: var(--text-main);">Tidak ada pengajuan cuti</div>
          <p style="margin: 4px 0 0 0; font-size: 13px;">Kategori "${activeTab}" saat ini tidak memiliki data permohonan.</p>
        </div>
      ` : `
        <div style="display: flex; flex-direction: column; gap: 16px;">
          ${filteredLeaves.map(leave => `
            <div class="card" style="display: flex; flex-direction: column; gap: 14px; border-left: 4px solid ${
              leave.status === 'Approved' ? 'var(--success-500)' :
              leave.status === 'Rejected' ? 'var(--danger-500)' : 'var(--warning-500)'
            };">
              <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 10px;">
                <div style="display: flex; align-items: center; gap: 14px;">
                  <div style="width: 44px; height: 44px; border-radius: var(--radius-full); background: var(--primary-50); color: var(--primary-700); font-weight: 700; display: flex; align-items: center; justify-content: center; font-size: 16px; border: 1px solid var(--primary-200);">
                    ${leave.name.split(' ').map(n=>n[0]).join('').substring(0, 2)}
                  </div>
                  <div>
                    <h3 style="font-size: 17px; font-weight: 700; color: var(--text-main); margin-bottom: 2px;">
                      ${leave.name}
                    </h3>
                    <div style="font-size: 12px; color: var(--text-muted);">
                      ${leave.employeeId} &bull; ${leave.department} &bull; Diajukan: ${formatDate(leave.appliedDate)}
                    </div>
                  </div>
                </div>

                <div style="display: flex; align-items: center; gap: 8px;">
                  <span class="badge ${leave.type === 'Cuti Sakit' ? 'badge-danger' : 'badge-primary'}">
                    ${leave.type}
                  </span>
                  <span class="badge ${
                    leave.status === 'Approved' ? 'badge-success' :
                    leave.status === 'Rejected' ? 'badge-danger' : 'badge-warning'
                  }">
                    <span class="badge-dot"></span>
                    ${leave.status}
                  </span>
                </div>
              </div>

              <!-- Dates & Duration Info -->
              <div style="background: var(--gray-50); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 14px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px;">
                <div style="font-size: 13px; display: flex; align-items: center; gap: 8px;">
                  <span style="color: var(--text-muted);">${icon('calendar', { size: 16 })}</span>
                  <div>
                    <span style="color: var(--text-muted); display: block; font-size: 11px;">Periode Cuti:</span>
                    <strong style="color: var(--text-main); font-size: 13px;">
                      ${formatDate(leave.startDate)} &mdash; ${formatDate(leave.endDate)}
                    </strong>
                  </div>
                </div>
                <div style="font-size: 13px;">
                  <span style="color: var(--text-muted); display: block; font-size: 11px;">Total Durasi:</span>
                  <strong style="color: var(--primary-700); font-size: 14px;">${leave.days || leave.daysCount || 1} Hari Kerja</strong>
                </div>
                ${leave.attachment ? `
                  <div style="font-size: 12px; display: flex; align-items: center; gap: 6px;">
                    <span style="color: var(--text-muted);">${icon('paperclip', { size: 14 })}</span>
                    <div>
                      <span style="color: var(--text-muted); display: block; font-size: 11px;">Dokumen Pendukung:</span>
                      <span style="color: var(--primary-600); font-weight: 600;">
                        ${leave.attachment}
                      </span>
                    </div>
                  </div>
                ` : ''}
              </div>

              <!-- Reason Statement -->
              <div style="font-size: 13px; color: var(--text-main); line-height: 1.5;">
                <span style="font-weight: 600; color: var(--text-muted);">Keterangan: </span>
                <span>"${leave.reason}"</span>
              </div>

              ${leave.rejectReason ? `
                <div style="font-size: 13px; color: var(--danger-700); background: var(--danger-50); padding: 10px 14px; border-radius: var(--radius-sm); border: 1px solid var(--danger-200);">
                  <strong>Catatan Penolakan HR:</strong> ${leave.rejectReason}
                </div>
              ` : ''}

              <!-- Actions for Pending Status -->
              ${leave.status === 'Pending' ? `
                <div style="display: flex; justify-content: flex-end; gap: 10px; border-top: 1px solid var(--border-subtle); padding-top: 12px;">
                  <button class="btn btn-outline-danger btn-sm" data-action-reject="${leave.id}" data-name="${leave.name}">
                    ${icon('x', { size: 13 })} Tolak Pengajuan
                  </button>
                  <button class="btn btn-success btn-sm" data-action-approve="${leave.id}" data-name="${leave.name}">
                    ${icon('check', { size: 13 })} Setujui Permohonan Cuti
                  </button>
                </div>
              ` : ''}
            </div>
          `).join('')}
        </div>
      `}
    </div>
  `;
}

export function initLeavesPage() {
  document.querySelectorAll('[data-leave-tab]').forEach(tab => {
    tab.addEventListener('click', () => {
      activeTab = tab.dataset.leaveTab;
      const contentRoot = document.getElementById('content-mount');
      if (contentRoot) {
        contentRoot.innerHTML = renderLeavesPage();
        initLeavesPage();
      }
    });
  });

  // Approve action
  document.querySelectorAll('[data-action-approve]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.actionApprove;
      const name = btn.dataset.name;
      store.updateLeaveStatus(id, 'Approved');
      showToast(`Permohonan cuti ${name} telah disetujui di database`, 'success');
      const contentRoot = document.getElementById('content-mount');
      if (contentRoot) {
        contentRoot.innerHTML = renderLeavesPage();
        initLeavesPage();
      }
    });
  });

  // Reject action
  document.querySelectorAll('[data-action-reject]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.actionReject;
      const name = btn.dataset.name;

      showModal({
        title: 'Tolak Permohonan Cuti',
        content: `
          <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 12px;">
            Berikan alasan penolakan permohonan cuti untuk <strong>${name}</strong>:
          </p>
          <textarea id="reject-reason-input" class="form-control" rows="3" placeholder="Contoh: Kebutuhan operasional mendesak di lini perakitan"></textarea>
        `,
        confirmText: 'Kirim Penolakan',
        confirmClass: 'btn-danger',
        onConfirm: () => {
          const reason = document.getElementById('reject-reason-input').value.trim() || 'Tidak disetujui pimpinan divisi';
          store.updateLeaveStatus(id, 'Rejected', reason);
          showToast(`Permohonan cuti ${name} telah ditolak di database`, 'info');
          const contentRoot = document.getElementById('content-mount');
          if (contentRoot) {
            contentRoot.innerHTML = renderLeavesPage();
            initLeavesPage();
          }
          return true;
        }
      });
    });
  });

  // Add leave modal
  const addBtn = document.getElementById('btn-add-leave-modal');
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      const employees = store.getEmployees();
      const content = `
        <form id="add-leave-form">
          <div class="form-group">
            <label class="form-label">Karyawan Pemohon</label>
            <select id="modal-leave-emp" class="form-control" required>
              ${employees.map(e => `<option value="${e.id}|${e.name}|${e.department}">${e.name} (${e.department})</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Jenis Cuti / Izin</label>
            <select id="modal-leave-type" class="form-control" required>
              <option value="Cuti Tahunan">Cuti Tahunan</option>
              <option value="Izin Sakit">Izin Sakit (Surat Dokter)</option>
              <option value="Izin Pribadi">Izin Pribadi / Urusan Keluarga</option>
              <option value="Cuti Melahirkan / Bersalin">Cuti Melahirkan / Bersalin</option>
            </select>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Tanggal Mulai</label>
              <input type="date" id="modal-leave-start" class="form-control" value="${new Date().toISOString().split('T')[0]}" required />
            </div>
            <div class="form-group">
              <label class="form-label">Tanggal Selesai</label>
              <input type="date" id="modal-leave-end" class="form-control" value="${new Date().toISOString().split('T')[0]}" required />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Alasan Pengajuan</label>
            <textarea id="modal-leave-reason" class="form-control" rows="2" placeholder="Keperluan dan keterangan tambahan..." required></textarea>
          </div>
        </form>
      `;

      showModal({
        title: 'Ajukan Permohonan Cuti Karyawan',
        content,
        confirmText: 'Kirim Permohonan ke Database',
        onConfirm: () => {
          const empVal = document.getElementById('modal-leave-emp').value.split('|');
          const type = document.getElementById('modal-leave-type').value;
          const startDate = document.getElementById('modal-leave-start').value;
          const endDate = document.getElementById('modal-leave-end').value;
          const reason = document.getElementById('modal-leave-reason').value.trim();

          if (!reason) {
            showToast('Alasan pengajuan wajib diisi', 'error');
            return false;
          }

          store.addLeave({
            employeeId: empVal[0],
            name: empVal[1],
            department: empVal[2],
            type,
            startDate,
            endDate,
            daysCount: 2,
            reason
          });

          showToast('Permohonan cuti berhasil disimpan ke database', 'success');
          const contentRoot = document.getElementById('content-mount');
          if (contentRoot) {
            contentRoot.innerHTML = renderLeavesPage();
            initLeavesPage();
          }
          return true;
        }
      });
    });
  }
}
