/**
 * Employee Add / Edit Form Page
 */
import { store } from '../store.js';
import { validateForm } from '../utils/validate.js';
import { showToast } from '../components/toast.js';
import { icon } from '../utils/icons.js';
import { getRegions } from '../services/regions.js';
import {
  escapeHtml,
  parseEmployeeAddress,
  serializeEmployeeAddress
} from '../utils/address.js';

const REGION_LEVELS = ['provinces', 'regencies', 'districts', 'villages'];
const REGION_LABELS = {
  provinces: 'provinsi',
  regencies: 'kabupaten/kota',
  districts: 'kecamatan',
  villages: 'kelurahan/desa'
};
const REGION_PLACEHOLDERS = {
  provinces: 'Pilih Provinsi',
  regencies: 'Pilih Kabupaten/Kota',
  districts: 'Pilih Kecamatan',
  villages: 'Pilih Kelurahan/Desa'
};

export function renderEmployeeFormPage() {
  const hash = window.location.hash;
  let employeeId = null;
  if (hash.includes('?')) {
    const params = new URLSearchParams(hash.split('?')[1]);
    employeeId = params.get('id');
  }

  const isEdit = Boolean(employeeId);
  const emp = isEdit ? store.getEmployee(employeeId) : null;
  const departments = store.getDepartments();
  const positions = store.getPositions();
  const savedAddress = parseEmployeeAddress(emp?.address);
  const toDateInputValue = value => value ? String(value).slice(0, 10) : '';

  return `
    <div class="employee-form-page animate-fade-in">
      <div class="page-header-row">
        <div class="page-title-wrap">
          <div class="eyebrow">${isEdit ? 'Perbarui Profil' : 'Karyawan Baru'}</div>
          <h1>${isEdit ? `Edit Data: ${emp?.name || ''}` : 'Formulir Tambah Karyawan'}</h1>
          <p>Lengkapi informasi identitas, kontrak kerja, dan rincian kontak darurat.</p>
        </div>
        <div>
          <a href="#/employees" class="btn btn-secondary">
            &larr; Kembali ke Data Karyawan
          </a>
        </div>
      </div>

      <form id="employee-crud-form">
        <!-- Section 1: Informasi Personal -->
        <div class="card" style="margin-bottom: 24px;">
          <div class="card-header">
            <div>
              <h3 class="card-title">1. Informasi Pribadi & Identitas</h3>
              <p class="card-desc">Data identitas dasar karyawan sesuai KTP</p>
            </div>
            <span class="badge badge-primary">Wajib</span>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="emp-name">Nama Lengkap <span class="required">*</span></label>
              <input type="text" id="emp-name" class="form-control" placeholder="Nama lengkap karyawan" value="${emp?.name || ''}" required />
              <div class="form-feedback error" id="err-name" style="display: none;"></div>
            </div>

            <div class="form-group">
              <label class="form-label" for="emp-email">Email Korporat <span class="required">*</span></label>
              <input type="email" id="emp-email" class="form-control" placeholder="nama@perusahaan.com" value="${emp?.email || ''}" required />
              <div class="form-feedback error" id="err-email" style="display: none;"></div>
            </div>
          </div>

          <div class="form-row-3">
            <div class="form-group">
              <label class="form-label" for="emp-phone">Nomor Telepon / WhatsApp <span class="required">*</span></label>
              <input type="text" id="emp-phone" class="form-control" placeholder="0812-xxxx-xxxx" value="${emp?.phone || ''}" required />
              <div class="form-feedback error" id="err-phone" style="display: none;"></div>
            </div>

            <div class="form-group">
              <label class="form-label" for="emp-gender">Jenis Kelamin <span class="required">*</span></label>
              <select id="emp-gender" class="form-control" required>
                <option value="">Pilih Gender</option>
                <option value="Laki-laki" ${emp?.gender === 'Laki-laki' ? 'selected' : ''}>Laki-laki</option>
                <option value="Perempuan" ${emp?.gender === 'Perempuan' ? 'selected' : ''}>Perempuan</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label" for="emp-birthdate">Tanggal Lahir</label>
              <input type="date" id="emp-birthdate" class="form-control" value="${toDateInputValue(emp?.birthDate)}" />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Wilayah Domisili</label>
            <p class="card-desc" style="margin: 0 0 12px;">
              Pilih berurutan dari provinsi hingga kelurahan/desa. Semua pilihan wilayah opsional.
            </p>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="emp-address-province">Provinsi</label>
                <select id="emp-address-province" class="form-control">
                  <option value="">Memuat provinsi...</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="emp-address-regency">Kabupaten/Kota</label>
                <select id="emp-address-regency" class="form-control" disabled>
                  <option value="">Pilih Kabupaten/Kota</option>
                </select>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="emp-address-district">Kecamatan</label>
                <select id="emp-address-district" class="form-control" disabled>
                  <option value="">Pilih Kecamatan</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="emp-address-village">Kelurahan/Desa</label>
                <select id="emp-address-village" class="form-control" disabled>
                  <option value="">Pilih Kelurahan/Desa</option>
                </select>
              </div>
            </div>
            <p id="address-region-status" class="card-desc" role="status" style="margin: 0 0 12px;"></p>
            <button type="button" class="btn btn-secondary" id="btn-retry-regions" hidden style="margin-bottom: 12px;">
              Coba Muat Wilayah Lagi
            </button>
            <label class="form-label" for="emp-address">Alamat Jalan / Detail</label>
            <textarea id="emp-address" class="form-control" rows="2" placeholder="Nama jalan, nomor rumah, RT/RW, patokan...">${escapeHtml(savedAddress.detail)}</textarea>
          </div>
        </div>

        <!-- Section 2: Informasi Pekerjaan & Kontrak -->
        <div class="card" style="margin-bottom: 24px;">
          <div class="card-header">
            <div>
              <h3 class="card-title">2. Informasi Pekerjaan & Penempatan</h3>
              <p class="card-desc">Departemen divisi, posisi jabatan, dan masa kerja</p>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="emp-department">Departemen <span class="required">*</span></label>
              <select id="emp-department" class="form-control" required>
                <option value="">Pilih Departemen</option>
                ${departments.map(d => `
                  <option value="${d.name}" ${emp?.department === d.name ? 'selected' : ''}>${d.name}</option>
                `).join('')}
              </select>
            </div>

            <div class="form-group">
              <label class="form-label" for="emp-position">Jabatan / Posisi <span class="required">*</span></label>
              <select id="emp-position" class="form-control" required>
                <option value="">Pilih Jabatan</option>
                ${positions.map(p => `
                  <option value="${p.title}" ${emp?.position === p.title ? 'selected' : ''}>${p.title} (${p.level})</option>
                `).join('')}
              </select>
            </div>
          </div>

          <div class="form-row-3">
            <div class="form-group">
              <label class="form-label" for="emp-joindate">Tanggal Masuk Kerja <span class="required">*</span></label>
              <input type="date" id="emp-joindate" class="form-control" value="${toDateInputValue(emp?.joinDate) || new Date().toISOString().split('T')[0]}" required />
            </div>

            <div class="form-group">
              <label class="form-label" for="emp-status">Status Kepegawaian <span class="required">*</span></label>
              <select id="emp-status" class="form-control" required>
                <option value="Tetap" ${emp?.status === 'Tetap' ? 'selected' : ''}>Tetap</option>
                <option value="Kontrak" ${emp?.status === 'Kontrak' ? 'selected' : ''}>Kontrak</option>
                <option value="Probation" ${emp?.status === 'Probation' ? 'selected' : ''}>Probation</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label" for="emp-manager">Atasan Langsung (Manager)</label>
              <input type="text" id="emp-manager" class="form-control" placeholder="Nama atasan" value="${emp?.manager || ''}" />
            </div>
          </div>
        </div>

        <!-- Section 3: Kontak Darurat -->
        <div class="card" style="margin-bottom: 24px;">
          <div class="card-header">
            <div>
              <h3 class="card-title">3. Kontak Darurat (Emergency Contact)</h3>
              <p class="card-desc">Pihak yang dapat dihubungi dalam keadaan mendesak</p>
            </div>
          </div>

          <div class="form-row-3">
            <div class="form-group">
              <label class="form-label" for="emp-em-name">Nama Kontak</label>
              <input type="text" id="emp-em-name" class="form-control" placeholder="Nama keluarga / kerabat" value="${emp?.emergencyContact?.name || ''}" />
            </div>

            <div class="form-group">
              <label class="form-label" for="emp-em-rel">Hubungan</label>
              <input type="text" id="emp-em-rel" class="form-control" placeholder="Suami / Istri / Orang Tua / Saudara" value="${emp?.emergencyContact?.relation || ''}" />
            </div>

            <div class="form-group">
              <label class="form-label" for="emp-em-phone">Nomor Telepon Darurat</label>
              <input type="text" id="emp-em-phone" class="form-control" placeholder="08xx-xxxx-xxxx" value="${emp?.emergencyContact?.phone || ''}" />
            </div>
          </div>
        </div>

        <!-- Actions Bar -->
        <div style="display: flex; align-items: center; justify-content: space-between; padding-top: 10px;">
          <a href="#/employees" class="btn btn-secondary">
            Batal
          </a>
          <div style="display: flex; gap: 12px;">
            <button type="button" class="btn btn-secondary" id="btn-save-draft">
              ${icon('fileText', { size: 15 })} Simpan Draft
            </button>
            <button type="submit" class="btn btn-primary" id="btn-save-employee">
              ${icon('check', { size: 15 })} ${isEdit ? 'Perbarui Karyawan' : 'Simpan Karyawan'}
            </button>
          </div>
        </div>
      </form>
    </div>
  `;
}

export function initEmployeeFormPage() {
  const hash = window.location.hash;
  let employeeId = null;
  if (hash.includes('?')) {
    const params = new URLSearchParams(hash.split('?')[1]);
    employeeId = params.get('id');
  }

  const form = document.getElementById('employee-crud-form');
  const draftBtn = document.getElementById('btn-save-draft');
  const savedAddress = parseEmployeeAddress(
    employeeId ? store.getEmployee(employeeId)?.address : ''
  );

  const hasChangedRegionSelection = initializeAddressRegions(savedAddress);

  const nameInput = document.getElementById('emp-name');
  const emNameInput = document.getElementById('emp-em-name');
  const phoneInput = document.getElementById('emp-phone');
  const emPhoneInput = document.getElementById('emp-em-phone');

  // Real-time input sanitization: Block numbers and symbols in Name fields
  const restrictNameInput = (e) => {
    e.target.value = e.target.value.replace(/[^a-zA-Z\s\.,'\-]/g, '');
  };

  // Real-time input sanitization: Block letters and special chars in Phone fields
  const restrictPhoneInput = (e) => {
    e.target.value = e.target.value.replace(/[^0-9+\-\s]/g, '');
  };

  if (nameInput) nameInput.addEventListener('input', restrictNameInput);
  if (emNameInput) emNameInput.addEventListener('input', restrictNameInput);
  if (phoneInput) phoneInput.addEventListener('input', restrictPhoneInput);
  if (emPhoneInput) emPhoneInput.addEventListener('input', restrictPhoneInput);

  if (draftBtn) {
    draftBtn.addEventListener('click', () => {
      const draftData = {
        name: document.getElementById('emp-name')?.value,
        email: document.getElementById('emp-email')?.value,
        phone: document.getElementById('emp-phone')?.value,
        department: document.getElementById('emp-department')?.value,
        position: document.getElementById('emp-position')?.value
      };
      localStorage.setItem('hrms_emp_draft', JSON.stringify(draftData));
      showToast('Draft data karyawan berhasil disimpan sementara di browser', 'info');
    });
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = document.getElementById('emp-name').value.trim();
      const email = document.getElementById('emp-email').value.trim();
      const phone = document.getElementById('emp-phone').value.trim();
      const gender = document.getElementById('emp-gender').value;
      const birthDate = document.getElementById('emp-birthdate').value;
      const preserveSavedRegions = !hasChangedRegionSelection();
      const address = serializeEmployeeAddress({
        detail: document.getElementById('emp-address').value,
        province: getSelectedRegion('emp-address-province') || (preserveSavedRegions ? savedAddress.province : null),
        regency: getSelectedRegion('emp-address-regency') || (preserveSavedRegions ? savedAddress.regency : null),
        district: getSelectedRegion('emp-address-district') || (preserveSavedRegions ? savedAddress.district : null),
        village: getSelectedRegion('emp-address-village') || (preserveSavedRegions ? savedAddress.village : null)
      });
      const department = document.getElementById('emp-department').value;
      const position = document.getElementById('emp-position').value;
      const joinDate = document.getElementById('emp-joindate').value;
      const status = document.getElementById('emp-status').value;
      const manager = document.getElementById('emp-manager').value.trim();

      const emName = document.getElementById('emp-em-name').value.trim();
      const emRel = document.getElementById('emp-em-rel').value.trim();
      const emPhone = document.getElementById('emp-em-phone').value.trim();

      const validation = validateForm(
        {
          name: { required: true, name: true, requiredMsg: 'Nama karyawan wajib diisi' },
          email: { required: true, email: true, requiredMsg: 'Email wajib diisi' },
          phone: { required: true, phone: true, requiredMsg: 'Nomor telepon wajib diisi' },
          department: { required: true, requiredMsg: 'Departemen harus dipilih' },
          position: { required: true, requiredMsg: 'Jabatan harus dipilih' }
        },
        { name, email, phone, department, position }
      );

      if (!validation.isValid) {
        const firstErrorKey = Object.keys(validation.errors)[0];
        showToast(validation.errors[firstErrorKey], 'error');
        return;
      }

      const payload = {
        name,
        email,
        phone,
        gender,
        birthDate,
        address,
        department,
        position,
        joinDate,
        status,
        manager,
        emergencyContact: {
          name: emName,
          relation: emRel,
          phone: emPhone
        }
      };

      if (employeeId) {
        const saveButton = document.getElementById('btn-save-employee');
        if (saveButton) saveButton.disabled = true;
        try {
          await store.updateEmployee(employeeId, payload);
        } catch (error) {
          showToast(`Data karyawan gagal diperbarui: ${error.message}`, 'error');
          if (saveButton) saveButton.disabled = false;
          return;
        }
        showToast(`Data ${name} berhasil diperbarui`, 'success');
      } else {
        store.addEmployee(payload);
        showToast(`Karyawan ${name} berhasil didaftarkan`, 'success');
      }

      localStorage.removeItem('hrms_emp_draft');
      window.location.hash = '#/employees';
    });
  }
}

function getSelectedRegion(selectId) {
  const select = document.getElementById(selectId);
  const option = select?.selectedOptions[0];
  return option?.value ? { code: option.value, name: option.textContent } : null;
}

function initializeAddressRegions(savedAddress) {
  const selects = {
    provinces: document.getElementById('emp-address-province'),
    regencies: document.getElementById('emp-address-regency'),
    districts: document.getElementById('emp-address-district'),
    villages: document.getElementById('emp-address-village')
  };
  if (Object.values(selects).some(select => !select)) return;

  const status = document.getElementById('address-region-status');
  const retryButton = document.getElementById('btn-retry-regions');
  const sequences = Object.fromEntries(REGION_LEVELS.map(level => [level, 0]));
  let retryLoad = null;
  let selectionChanged = false;

  function setStatus(message, isError = false) {
    status.textContent = message;
    status.style.color = isError ? 'var(--danger, #b91c1c)' : 'var(--text-muted)';
  }

  function setOptions(select, items, placeholder, selectedCode = '') {
    select.replaceChildren(new Option(placeholder, ''));
    for (const item of items) {
      select.add(new Option(item.name, item.code));
    }
    if (selectedCode && items.some(item => item.code === selectedCode)) {
      select.value = selectedCode;
    }
  }

  function clearOptions(level) {
    sequences[level] += 1;
    setOptions(selects[level], [], REGION_PLACEHOLDERS[level]);
    selects[level].disabled = true;
    retryButton.hidden = true;
    retryLoad = null;
  }

  async function loadOptions(level, parentCode = '', selectedCode = '') {
    const sequence = ++sequences[level];
    const select = selects[level];
    select.disabled = true;
    setOptions(select, [], parentCode ? `Memuat ${REGION_LABELS[level]}...` : REGION_PLACEHOLDERS[level]);
    retryButton.hidden = true;
    retryLoad = null;

    if (!parentCode && level !== 'provinces') return false;

    setStatus(`Memuat daftar ${REGION_LABELS[level]}...`);
    try {
      const regions = await getRegions(level, parentCode);
      if (sequence !== sequences[level]) return false;
      setOptions(select, regions, REGION_PLACEHOLDERS[level], selectedCode);
      select.disabled = false;
      setStatus('Data wilayah bersumber dari wilayah.id.');
      return true;
    } catch (error) {
      if (sequence !== sequences[level]) return false;
      setOptions(select, [], `Gagal memuat ${REGION_LABELS[level]}`);
      setStatus(`Gagal memuat daftar ${REGION_LABELS[level]}: ${error.message}`, true);
      retryButton.hidden = false;
      retryLoad = () => loadOptions(level, parentCode, selectedCode);
      return false;
    }
  }

  selects.provinces.addEventListener('change', () => {
    selectionChanged = true;
    clearOptions('regencies');
    clearOptions('districts');
    clearOptions('villages');
    if (selects.provinces.value) {
      loadOptions('regencies', selects.provinces.value);
    } else {
      setStatus('Pilih provinsi untuk memuat kabupaten/kota.');
    }
  });

  selects.regencies.addEventListener('change', () => {
    selectionChanged = true;
    clearOptions('districts');
    clearOptions('villages');
    if (selects.regencies.value) {
      loadOptions('districts', selects.regencies.value);
    } else {
      setStatus('Pilih kabupaten/kota untuk memuat kecamatan.');
    }
  });

  selects.districts.addEventListener('change', () => {
    selectionChanged = true;
    clearOptions('villages');
    if (selects.districts.value) {
      loadOptions('villages', selects.districts.value);
    } else {
      setStatus('Pilih kecamatan untuk memuat kelurahan/desa.');
    }
  });

  retryButton.addEventListener('click', () => {
    if (retryLoad) retryLoad();
  });

  async function restoreSavedSelection() {
    const provinceLoaded = await loadOptions('provinces', '', savedAddress.province?.code);
    if (!provinceLoaded || !selects.provinces.value) return;

    const regencyLoaded = await loadOptions(
      'regencies',
      selects.provinces.value,
      savedAddress.regency?.code
    );
    if (!regencyLoaded || !selects.regencies.value) return;

    const districtLoaded = await loadOptions(
      'districts',
      selects.regencies.value,
      savedAddress.district?.code
    );
    if (!districtLoaded || !selects.districts.value) return;

    await loadOptions('villages', selects.districts.value, savedAddress.village?.code);
  }

  restoreSavedSelection();
  return () => selectionChanged;
}
