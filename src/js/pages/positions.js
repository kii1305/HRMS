/**
 * Positions Management Page with Clean SVG Icons
 */
import { store } from '../store.js';
import { formatRupiah } from '../utils/format.js';
import { closeModal, showModal, showConfirmModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';
import { icon } from '../utils/icons.js';

export function renderPositionsPage() {
  const positions = store.getPositions();
  const employees = store.getEmployees();

  return `
    <div class="positions-page animate-fade-in">
      <div class="page-header-row">
        <div class="page-title-wrap">
          <div class="eyebrow">Struktur Kepegawaian</div>
          <h1>Daftar Jabatan & Level</h1>
          <p>Standardisasi jenjang karir, kualifikasi posisi, dan benchmark gaji pokok jabatan.</p>
        </div>
        <button class="btn btn-primary" id="btn-add-pos" ${store.getDepartments().length ? '' : 'disabled'}>
          ${icon('plus', { size: 16 })} Tambah Jabatan Baru
        </button>
      </div>

      ${store.getDepartments().length ? '' : `
        <div class="card" style="margin-bottom: 20px;">
          <p class="card-desc" style="margin: 0;">
            Buat departemen terlebih dahulu sebelum menambahkan jabatan.
            <a href="#/departments">Buka Departemen &amp; Divisi</a>
          </p>
        </div>
      `}

      <div class="table-container">
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>ID Posisi</th>
                <th>Nama Jabatan</th>
                <th>Tingkat (Level)</th>
                <th>Departemen Terkait</th>
                <th>Standar Gaji Pokok</th>
                <th>Jumlah Pemegang</th>
                <th style="text-align: right;">Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${positions.map(pos => {
                const holderCount = employees.filter(e => e.position === pos.title).length;
                return `
                  <tr>
                    <td style="font-family: monospace; font-weight: 700; color: var(--primary-700);">${pos.id}</td>
                    <td style="font-weight: 600; color: var(--text-main);">${pos.title}</td>
                    <td>
                      <span class="badge ${pos.level === 'Manager' ? 'badge-primary' : pos.level === 'Supervisor' ? 'badge-info' : 'badge-neutral'}">
                        ${pos.level}
                      </span>
                    </td>
                    <td>${pos.department}</td>
                    <td style="font-weight: 600; color: var(--text-main);">${formatRupiah(pos.baseSalary)}</td>
                    <td>
                      <span class="badge badge-neutral">${holderCount} Orang</span>
                    </td>
                    <td style="text-align: right;">
                      <div class="action-buttons" style="justify-content: flex-end; display: flex;">
                        <button class="action-btn delete" data-delete-pos="${pos.id}" data-title="${pos.title}" title="Hapus">
                          ${icon('trash', { size: 14 })}
                        </button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

export function initPositionsPage() {
  const addBtn = document.getElementById('btn-add-pos');

  if (addBtn) {
    addBtn.addEventListener('click', () => {
      const departments = store.getDepartments();
      const content = `
        <form id="pos-modal-form">
          <div class="form-group">
            <label class="form-label">Nama Jabatan</label>
            <input type="text" id="modal-pos-title" class="form-control" placeholder="Contoh: Quality Assurance Specialist" required />
          </div>
          <div class="form-group">
            <label class="form-label">Departemen</label>
            <select id="modal-pos-dept" class="form-control" required>
              ${departments.map(d => `<option value="${d.name}">${d.name}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Jenjang Level</label>
            <select id="modal-pos-level" class="form-control" required>
              <option value="Staff">Staff</option>
              <option value="Senior Specialist">Senior Specialist</option>
              <option value="Supervisor">Supervisor</option>
              <option value="Manager">Manager</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Standar Gaji Pokok (IDR)</label>
            <input type="number" id="modal-pos-salary" class="form-control" placeholder="8500000" required />
          </div>
        </form>
      `;

      showModal({
        title: 'Tambah Jabatan Baru',
        content,
        confirmText: 'Simpan Jabatan',
        onConfirm: () => {
          const title = document.getElementById('modal-pos-title').value.trim();
          const department = document.getElementById('modal-pos-dept').value;
          const level = document.getElementById('modal-pos-level').value;
          const baseSalary = Number(document.getElementById('modal-pos-salary').value) || 0;

          if (!title) {
            showToast('Nama jabatan wajib diisi', 'error');
            return false;
          }

          const confirmButton = document.getElementById('modal-confirm-btn');
          if (confirmButton) confirmButton.disabled = true;
          store.addPosition({ title, department, level, baseSalary })
            .then(() => {
              showToast(`Jabatan ${title} berhasil disimpan ke database`, 'success');
              closeModal();
              window.location.reload();
            })
            .catch(error => {
              showToast(`Jabatan gagal disimpan: ${error.message}`, 'error');
              if (confirmButton) confirmButton.disabled = false;
            });
          return false;
        }
      });
    });
  }

  document.querySelectorAll('[data-delete-pos]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.deletePos;
      const title = btn.dataset.title;
      showConfirmModal({
        title: 'Hapus Jabatan',
        message: `Hapus jabatan <strong>${title}</strong> dari database?`,
        confirmText: 'Hapus Jabatan',
        confirmClass: 'btn-danger',
        onConfirm: () => {
          store.deletePosition(id);
          showToast(`Jabatan ${title} telah dihapus dari database`, 'info');
          setTimeout(() => window.location.reload(), 300);
        }
      });
    });
  });
}
