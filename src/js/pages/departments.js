/**
 * Departments Management Page with Clean SVG Icons
 */
import { store } from '../store.js';
import { formatRupiah } from '../utils/format.js';
import { closeModal, showModal, showConfirmModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';
import { icon } from '../utils/icons.js';

export function renderDepartmentsPage() {
  const departments = store.getDepartments();
  const employees = store.getEmployees();
  const totalEmployees = employees.length || 1;

  return `
    <div class="departments-page animate-fade-in">
      <div class="page-header-row">
        <div class="page-title-wrap">
          <div class="eyebrow">Struktur Organisasi</div>
          <h1>Departemen & Divisi</h1>
          <p>Kelola struktur unit kerja, pimpinan divisi, dan alokasi personel operasional.</p>
        </div>
        <button class="btn btn-primary" id="btn-add-dept">
          ${icon('plus', { size: 16 })} Tambah Departemen
        </button>
      </div>

      <!-- Department Cards Grid -->
      <div class="grid grid-cols-3 gap-6" id="dept-grid">
        ${departments.map(dept => {
          // Count active members in this department
          const memberCount = employees.filter(e => e.department === dept.name).length || dept.employeeCount;
          const ratioPercent = Math.min(100, Math.round((memberCount / totalEmployees) * 100));

          return `
            <div class="card" style="display: flex; flex-direction: column; justify-content: space-between;">
              <div>
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px;">
                  <span class="badge badge-neutral" style="font-family: monospace; font-weight: 700;">
                    ${dept.code}
                  </span>
                  <div class="action-buttons" style="display: flex; gap: 6px;">
                    <button class="action-btn edit" data-edit-dept="${dept.id}" title="Edit Departemen">
                      ${icon('edit', { size: 14 })}
                    </button>
                    <button class="action-btn delete" data-delete-dept="${dept.id}" data-name="${dept.name}" title="Hapus">
                      ${icon('trash', { size: 14 })}
                    </button>
                  </div>
                </div>

                <h3 style="font-size: 18px; font-weight: 700; color: var(--text-main); margin-bottom: 6px;">
                  ${dept.name}
                </h3>
                <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 16px;">
                  Kepala Divisi: <strong style="color: var(--text-main);">${dept.manager || 'Belum ditentukan'}</strong>
                </p>

                <!-- Headcount indicator -->
                <div style="background: var(--gray-50); border-radius: var(--radius-md); padding: 14px; margin-bottom: 14px; border: 1px solid var(--border-color);">
                  <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 6px;">
                    <span style="color: var(--text-muted);">Jumlah Personel:</span>
                    <strong style="color: var(--primary-700); font-size: 14px;">${memberCount} Karyawan</strong>
                  </div>
                  <div style="width: 100%; height: 6px; background: var(--gray-200); border-radius: var(--radius-full); overflow: hidden;">
                    <div style="width: ${ratioPercent}%; height: 100%; background: linear-gradient(90deg, var(--primary-500), var(--primary-600)); border-radius: var(--radius-full);"></div>
                  </div>
                  <div style="text-align: right; font-size: 11px; color: var(--text-muted); margin-top: 4px;">
                    ${ratioPercent}% dari total organisasi
                  </div>
                </div>
              </div>

              <div style="border-top: 1px solid var(--border-subtle); padding-top: 12px; display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: var(--text-muted);">
                <span>Alokasi Budget:</span>
                <strong style="color: var(--text-main); font-size: 13px;">${formatRupiah(dept.budget)}</strong>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

export function initDepartmentsPage() {
  const addBtn = document.getElementById('btn-add-dept');

  if (addBtn) {
    addBtn.addEventListener('click', () => {
      openDepartmentFormModal();
    });
  }

  document.querySelectorAll('[data-edit-dept]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.editDept;
      const dept = store.getDepartments().find(d => d.id === id);
      if (dept) openDepartmentFormModal(dept);
    });
  });

  document.querySelectorAll('[data-delete-dept]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.deleteDept;
      const name = btn.dataset.name;
      showConfirmModal({
        title: 'Hapus Departemen',
        message: `Hapus departemen <strong>${name}</strong>? Data akan dihapus dari database.`,
        confirmText: 'Hapus Departemen',
        confirmClass: 'btn-danger',
        onConfirm: () => {
          store.deleteDepartment(id);
          showToast(`Departemen ${name} telah dihapus dari database`, 'info');
          setTimeout(() => window.location.reload(), 300);
        }
      });
    });
  });
}

function openDepartmentFormModal(dept = null) {
  const isEdit = Boolean(dept);
  const employees = store.getEmployees();
  const selectedManager = employees.find(employee => employee.name === dept?.manager)?.id || '';
  const content = `
    <form id="dept-modal-form">
      <div class="form-group">
        <label class="form-label">Kode Departemen</label>
        <input type="text" id="modal-dept-code" class="form-control" placeholder="Contoh: PROD" value="${dept?.code || ''}" required />
      </div>
      <div class="form-group">
        <label class="form-label">Nama Departemen</label>
        <input type="text" id="modal-dept-name" class="form-control" placeholder="Contoh: Operations & Produksi" value="${dept?.name || ''}" required />
      </div>
      <div class="form-group">
        <label class="form-label">Kepala Divisi / Manager</label>
        <select id="modal-dept-mgr" class="form-control">
          <option value="">Belum ditentukan</option>
          ${employees.map(employee => `
            <option value="${employee.id}" ${selectedManager === employee.id ? 'selected' : ''}>
              ${employee.name} (${employee.id})
            </option>
          `).join('')}
        </select>
        ${employees.length ? '' : '<div class="form-feedback">Tambahkan karyawan terlebih dahulu untuk memilih kepala divisi.</div>'}
      </div>
      <div class="form-group">
        <label class="form-label">Alokasi Anggaran Bulanan (IDR)</label>
        <input type="number" id="modal-dept-budget" class="form-control" placeholder="0" value="${dept?.budget ?? ''}" min="0" />
      </div>
    </form>
  `;

  showModal({
    title: isEdit ? 'Edit Departemen' : 'Tambah Departemen Baru',
    content,
    confirmText: isEdit ? 'Simpan Perubahan' : 'Buat Departemen',
    onConfirm: () => {
      const code = document.getElementById('modal-dept-code').value.trim();
      const name = document.getElementById('modal-dept-name').value.trim();
      const manager = document.getElementById('modal-dept-mgr').value.trim();
      const budget = Number(document.getElementById('modal-dept-budget').value) || 0;

      if (!code || !name) {
        showToast('Kode dan nama departemen wajib diisi', 'error');
        return false;
      }

      const confirmButton = document.getElementById('modal-confirm-btn');
      if (confirmButton) confirmButton.disabled = true;
      const save = isEdit
        ? store.updateDepartment(dept.id, { code, name, manager, budget })
        : store.addDepartment({ code, name, manager, budget });
      save
        .then(() => {
          showToast(
            isEdit ? 'Departemen berhasil diperbarui di database' : 'Departemen berhasil disimpan ke database',
            'success'
          );
          closeModal();
          window.location.reload();
        })
        .catch(error => {
          showToast(`Departemen gagal disimpan: ${error.message}`, 'error');
          if (confirmButton) confirmButton.disabled = false;
        });
      return false;
    }
  });
}
