/**
 * System Settings & Admin Configuration Page with Clean SVG Icons
 */
import { store } from '../store.js';
import { showToast } from '../components/toast.js';
import { icon } from '../utils/icons.js';

let activeSettingTab = 'profile';

export function renderSettingsPage() {
  const settings = store.getSettings();
  const currentUser = store.getCurrentUser() || { name: 'Demo Employee 008', email: 'employee008@example.invalid' };

  return `
    <div class="settings-page animate-fade-in">
      <div class="page-header-row">
        <div class="page-title-wrap">
          <div class="eyebrow">Konfigurasi HRMS</div>
          <h1>Pengaturan Sistem</h1>
          <p>Konfigurasi parameter operasional perusahaan, kebijakan shift kerja, dan rumus perhitungan kompensasi.</p>
        </div>
      </div>

      <!-- Settings Tabs -->
      <div class="tabs-nav">
        <button class="tab-btn ${activeSettingTab === 'profile' ? 'active' : ''}" data-setting-tab="profile">
          ${icon('user', { size: 16, style: 'margin-right: 4px;' })} Profil Admin &amp; Keamanan
        </button>
        <button class="tab-btn ${activeSettingTab === 'shifts' ? 'active' : ''}" data-setting-tab="shifts">
          ${icon('clock', { size: 16, style: 'margin-right: 4px;' })} Shift &amp; Jam Kerja
        </button>
        <button class="tab-btn ${activeSettingTab === 'payroll-rules' ? 'active' : ''}" data-setting-tab="payroll-rules">
          ${icon('sliders', { size: 16, style: 'margin-right: 4px;' })} Rumus Gaji &amp; BPJS
        </button>
      </div>

      <div class="card">
        ${activeSettingTab === 'profile' ? `
          <form id="settings-profile-form">
            <h3 class="card-title" style="margin-bottom: 4px;">Informasi Akun HR Administrator</h3>
            <p class="card-desc" style="margin-bottom: 24px;">Kelola kredensial akses dan identitas pimpinan personalia</p>

            <div style="display: flex; align-items: center; gap: 20px; margin-bottom: 24px;">
              <div style="width: 72px; height: 72px; border-radius: 50%; background: linear-gradient(135deg, var(--primary-600), var(--info-600)); color: #fff; font-size: 26px; font-weight: 800; display: flex; align-items: center; justify-content: center; box-shadow: var(--shadow-md);">
                ${currentUser.avatar || 'AR'}
              </div>
              <div>
                <button type="button" class="btn btn-secondary btn-sm" onclick="alert('Fitur ganti foto avatar profil')">
                  ${icon('camera', { size: 14 })} Ganti Foto Profil
                </button>
                <div style="font-size: 11px; color: var(--text-muted); margin-top: 6px;">Format JPG, PNG atau GIF maks 2MB</div>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Nama Administrator</label>
                <input type="text" id="setting-admin-name" class="form-control" value="${currentUser.name}" required />
              </div>
              <div class="form-group">
                <label class="form-label">Email Administrator</label>
                <input type="email" id="setting-admin-email" class="form-control" value="${currentUser.email}" required />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Role Akses</label>
                <input type="text" class="form-control" value="${currentUser.role === 'admin' ? 'Super Administrator HR' : 'Staf Karyawan'}" disabled style="background: var(--gray-100);" />
              </div>
              <div class="form-group">
                <label class="form-label">Unit Departemen</label>
                <input type="text" class="form-control" value="Human Resources &amp; General Affairs" disabled style="background: var(--gray-100);" />
              </div>
            </div>

            <div style="display: flex; justify-content: flex-end; padding-top: 16px; border-top: 1px solid var(--border-color); margin-top: 24px;">
              <button type="submit" class="btn btn-primary">
                ${icon('check', { size: 15 })} Simpan Profil Admin
              </button>
            </div>
          </form>
        ` : activeSettingTab === 'shifts' ? `
          <form id="settings-shifts-form">
            <h3 class="card-title" style="margin-bottom: 4px;">Kebijakan Jam Kerja &amp; Shift Operasional</h3>
            <p class="card-desc" style="margin-bottom: 24px;">Standar presensi operasional plant pabrik dan kantor administrasi</p>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Hari Kerja Resmi</label>
                <input type="text" id="setting-work-days" class="form-control" value="${settings.workingHours?.workDays || 'Senin - Jumat'}" required />
              </div>
              <div class="form-group">
                <label class="form-label">Toleransi Keterlambatan (Menit)</label>
                <input type="number" id="setting-late-tol" class="form-control" value="${settings.workingHours?.lateToleranceMinutes || 15}" required />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Jadwal Shift Pagi (General Office &amp; Plant A)</label>
              <input type="text" id="setting-shift-1" class="form-control" value="${settings.workingHours?.shiftMorning || '08:00 - 17:00 WIB'}" required />
            </div>

            <div class="form-group">
              <label class="form-label">Jadwal Shift Sore (Plant Operations B)</label>
              <input type="text" id="setting-shift-2" class="form-control" value="${settings.workingHours?.shiftEvening || '16:00 - 00:00 WIB'}" required />
            </div>

            <div class="form-group">
              <label class="form-label">Jadwal Shift Malam (Maintenance LVD Induction Machine)</label>
              <input type="text" id="setting-shift-3" class="form-control" value="${settings.workingHours?.shiftNight || '00:00 - 08:00 WIB'}" required />
            </div>

            <div style="display: flex; justify-content: flex-end; padding-top: 16px; border-top: 1px solid var(--border-color); margin-top: 24px;">
              <button type="submit" class="btn btn-primary">
                ${icon('check', { size: 15 })} Simpan Jam Kerja
              </button>
            </div>
          </form>
        ` : `
          <form id="settings-payroll-form">
            <h3 class="card-title" style="margin-bottom: 4px;">Parameter Kompensasi &amp; Formula Potongan</h3>
            <p class="card-desc" style="margin-bottom: 24px;">Persentase pajak PPh 21, rate lembur Depnaker, dan iuran BPJS</p>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">PPh 21 Tarif Efektif (%)</label>
                <input type="number" id="setting-tax-rate" class="form-control" value="${settings.payrollRules?.taxRatePPh21 || 5}" step="0.5" required />
              </div>
              <div class="form-group">
                <label class="form-label">Upah Lembur per Jam (IDR)</label>
                <input type="number" id="setting-overtime-rate" class="form-control" value="${settings.payrollRules?.overtimeRatePerHour || 55000}" required />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">BPJS Kesehatan Iuran Karyawan (%)</label>
                <input type="number" id="setting-bpjs-kes" class="form-control" value="${settings.payrollRules?.bpjsKesehatanRate || 1}" step="0.1" required />
              </div>
              <div class="form-group">
                <label class="form-label">BPJS Ketenagakerjaan JHT (%)</label>
                <input type="number" id="setting-bpjs-tk" class="form-control" value="${settings.payrollRules?.bpjsKetenagakerjaanRate || 2}" step="0.1" required />
              </div>
            </div>

            <div style="display: flex; justify-content: flex-end; padding-top: 16px; border-top: 1px solid var(--border-color); margin-top: 24px;">
              <button type="submit" class="btn btn-primary">
                ${icon('check', { size: 15 })} Simpan Formula Kompensasi
              </button>
            </div>
          </form>
        `}
      </div>
    </div>
  `;
}

export function initSettingsPage() {
  document.querySelectorAll('[data-setting-tab]').forEach(tab => {
    tab.addEventListener('click', () => {
      activeSettingTab = tab.dataset.settingTab;
      const contentRoot = document.getElementById('content-mount');
      if (contentRoot) {
        contentRoot.innerHTML = renderSettingsPage();
        initSettingsPage();
      }
    });
  });

  const profileForm = document.getElementById('settings-profile-form');
  if (profileForm) {
    profileForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('setting-admin-name').value.trim();
      const email = document.getElementById('setting-admin-email').value.trim();
      const curUser = store.getCurrentUser();
      store.setCurrentUser({
        ...curUser,
        name,
        email
      });
      showToast('Profil Administrator berhasil diperbarui di database', 'success');
    });
  }

  const shiftForm = document.getElementById('settings-shifts-form');
  if (shiftForm) {
    shiftForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const workDays = document.getElementById('setting-work-days').value;
      const lateToleranceMinutes = Number(document.getElementById('setting-late-tol').value);
      const shiftMorning = document.getElementById('setting-shift-1').value;
      const shiftEvening = document.getElementById('setting-shift-2').value;
      const shiftNight = document.getElementById('setting-shift-3').value;

      store.updateSettings({
        workingHours: {
          workDays,
          lateToleranceMinutes,
          shiftMorning,
          shiftEvening,
          shiftNight
        }
      });
      showToast('Konfigurasi jam kerja berhasil disimpan ke database', 'success');
    });
  }

  const payrollForm = document.getElementById('settings-payroll-form');
  if (payrollForm) {
    payrollForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const taxRatePPh21 = Number(document.getElementById('setting-tax-rate').value);
      const overtimeRatePerHour = Number(document.getElementById('setting-overtime-rate').value);
      const bpjsKesehatanRate = Number(document.getElementById('setting-bpjs-kes').value);
      const bpjsKetenagakerjaanRate = Number(document.getElementById('setting-bpjs-tk').value);

      store.updateSettings({
        payrollRules: {
          taxRatePPh21,
          overtimeRatePerHour,
          bpjsKesehatanRate,
          bpjsKetenagakerjaanRate
        }
      });
      showToast('Parameter perhitungan gaji berhasil disimpan ke database', 'success');
    });
  }
}
