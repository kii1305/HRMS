/**
 * Claims & Reimbursement Management Page with Clean SVG Icons
 */
import { store } from '../store.js';
import { formatRupiah, formatDate } from '../utils/format.js';
import { showModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';
import { icon } from '../utils/icons.js';

let activeClaimTab = 'Pending';

export function renderClaimsPage() {
  const claims = store.getClaims();
  const pendingCount = claims.filter(c => c.status === 'Pending').length;
  const approvedCount = claims.filter(c => c.status === 'Approved').length;
  const totalApprovedAmount = claims
    .filter(c => c.status === 'Approved')
    .reduce((sum, c) => sum + (c.approvedAmount || c.amount), 0);

  const filtered = activeClaimTab === 'Semua' 
    ? claims 
    : claims.filter(c => c.status === activeClaimTab);

  return `
    <div class="claims-page animate-fade-in">
      <div class="page-header-row">
        <div class="page-title-wrap">
          <div class="eyebrow">Penggantian Biaya Operasional</div>
          <h1>Klaim &amp; Reimbursement</h1>
          <p>Verifikasi bukti struk pengeluaran dinas, jamuan klien, dan reimbursement medis karyawan.</p>
        </div>
        <button class="btn btn-primary" id="btn-add-claim-modal">
          ${icon('plus', { size: 15 })} Ajukan Klaim Baru
        </button>
      </div>

      <!-- Stats Summary -->
      <div class="stat-card-grid">
        <div class="stat-card">
          <div class="stat-info">
            <span class="stat-label">Menunggu Verifikasi</span>
            <div class="stat-value text-warning">${pendingCount} Klaim</div>
            <span class="stat-trend down" style="display: inline-flex; align-items: center; gap: 4px;">
              <span class="badge-dot" style="background:#f59e0b;"></span>
              Perlu pengecekan struk
            </span>
          </div>
          <div class="stat-icon warning">${icon('receipt', { size: 24 })}</div>
        </div>

        <div class="stat-card">
          <div class="stat-info">
            <span class="stat-label">Total Klaim Disetujui</span>
            <div class="stat-value text-success">${approvedCount} Klaim</div>
            <span class="stat-trend up" style="display: inline-flex; align-items: center; gap: 4px;">
              <span class="badge-dot" style="background:#10b981;"></span>
              Telah diverifikasi finance
            </span>
          </div>
          <div class="stat-icon success">${icon('checkCircle', { size: 24 })}</div>
        </div>

        <div class="stat-card">
          <div class="stat-info">
            <span class="stat-label">Total Dana Dicairkan</span>
            <div class="stat-value text-primary" style="font-size: 22px;">${formatRupiah(totalApprovedAmount)}</div>
            <span class="stat-trend neutral">Bulan September 2026</span>
          </div>
          <div class="stat-icon info">${icon('creditCard', { size: 24 })}</div>
        </div>
      </div>

      <!-- Tabs Navigation -->
      <div class="tabs-nav">
        <button class="tab-btn ${activeClaimTab === 'Pending' ? 'active' : ''}" data-claim-tab="Pending">
          Menunggu Review (${pendingCount})
        </button>
        <button class="tab-btn ${activeClaimTab === 'Approved' ? 'active' : ''}" data-claim-tab="Approved">
          Disetujui (${approvedCount})
        </button>
        <button class="tab-btn ${activeClaimTab === 'Semua' ? 'active' : ''}" data-claim-tab="Semua">
          Semua Klaim (${claims.length})
        </button>
      </div>

      <!-- List of Claims Cards -->
      ${filtered.length === 0 ? `
        <div class="card" style="text-align: center; padding: 48px 24px; color: var(--text-muted);">
          <div style="color: var(--text-subtle); margin-bottom: 8px;">
            ${icon('receipt', { size: 36 })}
          </div>
          <div style="font-size: 15px; font-weight: 600; color: var(--text-main);">Tidak ada pengajuan klaim</div>
          <p style="margin: 4px 0 0 0; font-size: 13px;">Kategori "${activeClaimTab}" tidak memiliki data pengajuan saat ini.</p>
        </div>
      ` : `
        <div style="display: flex; flex-direction: column; gap: 16px;">
          ${filtered.map(claim => `
            <div class="card" style="display: flex; flex-direction: column; gap: 14px;">
              <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 12px;">
                <div>
                  <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 4px;">
                    <h3 style="font-size: 17px; font-weight: 700; color: var(--text-main); margin: 0;">
                      ${claim.name}
                    </h3>
                    <span class="badge badge-neutral" style="font-size: 11px;">${claim.id}</span>
                  </div>
                  <div style="font-size: 12px; color: var(--text-muted);">
                    Kategori: <strong>${claim.category}</strong> &bull; Tanggal Transaksi: ${formatDate(claim.date)}
                  </div>
                </div>

                <div style="text-align: right;">
                  <div style="font-size: 20px; font-weight: 800; color: var(--primary-700);">
                    ${formatRupiah(claim.amount)}
                  </div>
                  <span class="badge ${claim.status === 'Approved' ? 'badge-success' : claim.status === 'Rejected' ? 'badge-danger' : 'badge-warning'}" style="margin-top: 4px;">
                    <span class="badge-dot"></span>
                    ${claim.status}
                  </span>
                </div>
              </div>

              <!-- Claim Note & Receipt -->
              <div style="background: var(--gray-50); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 14px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
                <div style="font-size: 13px; color: var(--text-main); flex: 1;">
                  <strong style="color: var(--text-muted); display: block; margin-bottom: 2px;">Keperluan Pengeluaran:</strong>
                  "${claim.description}"
                </div>
                ${claim.receipt ? `
                  <div style="font-size: 12px; background: #fff; padding: 6px 12px; border-radius: var(--radius-sm); border: 1px solid var(--border-color);">
                    <a href="javascript:void(0)" onclick="alert('Membuka bukti struk: ${claim.receipt}')" style="color: var(--primary-600); font-weight: 600; display: flex; align-items: center; gap: 6px;">
                      ${icon('camera', { size: 14 })} ${claim.receipt}
                    </a>
                  </div>
                ` : ''}
              </div>

              ${claim.approvedAmount ? `
                <div style="font-size: 13px; color: var(--success-700); background: var(--success-50); padding: 8px 12px; border-radius: var(--radius-sm); border: 1px solid var(--success-200); display: flex; align-items: center; gap: 6px;">
                  ${icon('check', { size: 14 })}
                  <span>Nominal yang disetujui untuk dicairkan: <strong>${formatRupiah(claim.approvedAmount)}</strong></span>
                </div>
              ` : ''}

              <!-- Actions -->
              ${claim.status === 'Pending' ? `
                <div style="display: flex; justify-content: flex-end; gap: 10px; border-top: 1px solid var(--border-subtle); padding-top: 12px;">
                  <button class="btn btn-outline-danger btn-sm" data-reject-claim="${claim.id}">
                    ${icon('x', { size: 13 })} Tolak Klaim
                  </button>
                  <button class="btn btn-success btn-sm" data-approve-claim="${claim.id}" data-amount="${claim.amount}">
                    ${icon('check', { size: 13 })} Setujui Pencairan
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

export function initClaimsPage() {
  document.querySelectorAll('[data-claim-tab]').forEach(tab => {
    tab.addEventListener('click', () => {
      activeClaimTab = tab.dataset.claimTab;
      const contentRoot = document.getElementById('content-mount');
      if (contentRoot) {
        contentRoot.innerHTML = renderClaimsPage();
        initClaimsPage();
      }
    });
  });

  // Approve claim
  document.querySelectorAll('[data-approve-claim]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.approveClaim;
      const amount = Number(btn.dataset.amount);
      store.updateClaimStatus(id, 'Approved', amount);
      showToast('Klaim reimbursement berhasil disetujui di database', 'success');
      const contentRoot = document.getElementById('content-mount');
      if (contentRoot) {
        contentRoot.innerHTML = renderClaimsPage();
        initClaimsPage();
      }
    });
  });

  // Reject claim
  document.querySelectorAll('[data-reject-claim]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.rejectClaim;
      store.updateClaimStatus(id, 'Rejected');
      showToast('Klaim telah ditolak di database', 'info');
      const contentRoot = document.getElementById('content-mount');
      if (contentRoot) {
        contentRoot.innerHTML = renderClaimsPage();
        initClaimsPage();
      }
    });
  });

  // Add claim modal
  const addBtn = document.getElementById('btn-add-claim-modal');
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      const employees = store.getEmployees();
      const content = `
        <form id="add-claim-form">
          <div class="form-group">
            <label class="form-label">Karyawan Pemohon</label>
            <select id="modal-claim-emp" class="form-control" required>
              ${employees.map(e => `<option value="${e.id}|${e.name}">${e.name} (${e.department})</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Kategori Pengeluaran</label>
            <select id="modal-claim-cat" class="form-control" required>
              <option value="Transportasi Dinas">Transportasi Dinas / Tol / BBM</option>
              <option value="Jamuan Klien & Meeting">Jamuan Klien & Meeting Bisnis</option>
              <option value="Alat & Komponen Lab">Alat & Komponen Lab / Mesin</option>
              <option value="Klaim Medis Rawat Jalan">Klaim Medis / Obat-obatan</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Nominal Biaya (IDR)</label>
            <input type="number" id="modal-claim-amount" class="form-control" placeholder="Contoh: 350000" required />
          </div>
          <div class="form-group">
            <label class="form-label">Deskripsi & Keperluan</label>
            <textarea id="modal-claim-desc" class="form-control" rows="2" placeholder="Uraian pengeluaran..." required></textarea>
          </div>
        </form>
      `;

      showModal({
        title: 'Ajukan Klaim Pengeluaran Baru',
        content,
        confirmText: 'Kirim Pengajuan ke Database',
        onConfirm: () => {
          const empVal = document.getElementById('modal-claim-emp').value.split('|');
          const category = document.getElementById('modal-claim-cat').value;
          const amount = Number(document.getElementById('modal-claim-amount').value);
          const description = document.getElementById('modal-claim-desc').value.trim();

          if (!amount || !description) {
            showToast('Nominal dan deskripsi wajib diisi', 'error');
            return false;
          }

          store.addClaim({
            employeeId: empVal[0],
            name: empVal[1],
            category,
            amount,
            description,
            receipt: 'struk_klaim_baru.jpg'
          });

          showToast('Klaim baru berhasil disimpan ke database', 'success');
          const contentRoot = document.getElementById('content-mount');
          if (contentRoot) {
            contentRoot.innerHTML = renderClaimsPage();
            initClaimsPage();
          }
          return true;
        }
      });
    });
  }
}
