/**
 * Mobile App - Klaim Biaya & Pengeluaran with Clean SVG Icons
 */
import { store } from '../../store.js';
import { formatRupiah, formatDate } from '../../utils/format.js';
import { showToast } from '../../components/toast.js';
import { icon } from '../../utils/icons.js';

export function renderMobileClaimsPage() {
  const user = store.getCurrentUser() || { name: 'Demo Employee 001', id: 'EMP-001' };
  const claims = store.getClaims().filter(c => c.employeeId === user.id || c.name === user.name);

  return `
    <div class="mobile-app-container animate-fade-in">
      <header class="mobile-header">
        <div style="display: flex; align-items: center; gap: 10px;">
          <a href="#/m-home" style="font-size: 18px; color: var(--text-main); text-decoration: none; display: flex; align-items: center;">
            ${icon('chevronLeft', { size: 20 })}
          </a>
          <strong style="font-size: 16px;">Klaim &amp; Reimbursement</strong>
        </div>
      </header>

      <div class="mobile-body">
        <!-- New Claim Form -->
        <div class="card" style="padding: 18px;">
          <h3 class="card-title" style="margin-bottom: 12px;">Ajukan Klaim Baru</h3>
          <form id="m-claim-form">
            <div class="form-group">
              <label class="form-label">Jenis Pengeluaran</label>
              <select id="m-claim-cat" class="form-control" required>
                <option value="Transportasi Dinas">Transportasi Dinas / Tol / BBM</option>
                <option value="Jamuan Klien & Meeting">Jamuan Klien / Meeting</option>
                <option value="Alat & Komponen Lab">Alat &amp; Komponen Proyek</option>
                <option value="Klaim Medis">Biaya Medis / Obat-obatan</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Nominal (IDR)</label>
              <input type="number" id="m-claim-amount" class="form-control" placeholder="Contoh: 250000" required />
            </div>

            <div class="form-group">
              <label class="form-label">Tanggal Transaksi</label>
              <input type="date" id="m-claim-date" class="form-control" value="${new Date().toISOString().split('T')[0]}" required />
            </div>

            <div class="form-group">
              <label class="form-label">Keterangan / Keperluan</label>
              <textarea id="m-claim-desc" class="form-control" rows="2" placeholder="Uraikan keperluan dinas..." required></textarea>
            </div>

            <div class="form-group">
              <label class="form-label">Foto Struk / Bukti Pembayaran</label>
              <div class="file-upload-zone" onclick="alert('Simulasi upload foto struk pengeluaran')" style="padding: 14px; text-align: center; border: 2px dashed var(--border-color); border-radius: var(--radius-md); cursor: pointer;">
                <div style="color: var(--primary-600); margin-bottom: 4px;">
                  ${icon('camera', { size: 22 })}
                </div>
                <div style="font-size: 12px; color: var(--text-muted);">Ketuk untuk mengambil foto struk</div>
              </div>
            </div>

            <button type="submit" class="btn btn-primary" style="width: 100%; height: 44px; display: flex; align-items: center; justify-content: center; gap: 8px;">
              ${icon('check', { size: 16 })}
              <span>Kirim Klaim ke Database</span>
            </button>
          </form>
        </div>

        <!-- Riwayat Klaim -->
        <div class="card" style="padding: 18px;">
          <h3 class="card-title" style="margin-bottom: 12px;">Riwayat Pengajuan Saya</h3>
          ${claims.length === 0 ? `
            <div style="text-align: center; color: var(--text-muted); font-size: 13px; padding: 16px 0;">
              Belum ada klaim pengeluaran yang diajukan.
            </div>
          ` : `
            <div style="display: flex; flex-direction: column; gap: 10px;">
              ${claims.map(c => `
                <div style="padding: 12px; background: var(--gray-50); border: 1px solid var(--border-color); border-radius: var(--radius-md);">
                  <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 4px;">
                    <strong style="font-size: 13px; color: var(--text-main);">${c.category}</strong>
                    <strong style="color: var(--primary-700); font-size: 14px;">${formatRupiah(c.amount)}</strong>
                  </div>
                  <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 6px;">
                    ${formatDate(c.date)} &bull; "${c.description}"
                  </div>
                  <span class="badge ${c.status === 'Approved' ? 'badge-success' : c.status === 'Rejected' ? 'badge-danger' : 'badge-warning'}">
                    ${c.status}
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

export function initMobileClaimsPage() {
  const form = document.getElementById('m-claim-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const user = store.getCurrentUser() || { name: 'Demo Employee 001', id: 'EMP-001' };
      const category = document.getElementById('m-claim-cat').value;
      const amount = Number(document.getElementById('m-claim-amount').value);
      const date = document.getElementById('m-claim-date').value;
      const description = document.getElementById('m-claim-desc').value.trim();

      store.addClaim({
        employeeId: user.id || 'EMP-001',
        name: user.name,
        category,
        amount,
        date,
        description,
        receipt: 'struk_mobile_upload.jpg'
      });

      showToast('Klaim Anda telah disimpan ke database untuk diverifikasi HR!', 'success');
      const contentRoot = document.getElementById('content-mount');
      if (contentRoot) {
        contentRoot.innerHTML = renderMobileClaimsPage();
        initMobileClaimsPage();
      }
    });
  }
}
