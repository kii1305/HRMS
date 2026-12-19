/**
 * Attendance Monitoring Page with Clean SVG Icons
 */
import { store } from '../store.js';
import { formatDate } from '../utils/format.js';
import { showModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';
import { icon } from '../utils/icons.js';

export function renderAttendancePage() {
  const attendanceList = store.getAttendance();

  const hadirCount = attendanceList.filter(a => a.status === 'Hadir').length;
  const telatCount = attendanceList.filter(a => a.status === 'Terlambat').length;
  const cutiCount = attendanceList.filter(a => a.status === 'Cuti' || a.status === 'Izin').length;
  const alphaCount = attendanceList.filter(a => a.status === 'Alpha').length;

  return `
    <div class="attendance-page animate-fade-in">
      <div class="page-header-row">
        <div class="page-title-wrap">
          <div class="eyebrow">Manajemen Presensi & Waktu Kerja</div>
          <h1>Monitoring Kehadiran</h1>
          <p>Pemantauan presensi karyawan berbasis Face Recognition CNN & Geotagging GPS secara langsung.</p>
        </div>
        <div style="display: flex; gap: 10px;">
          <button class="btn btn-secondary" id="btn-export-attendance">
            ${icon('printer', { size: 15 })} Cetak Rekap
          </button>
          <button class="btn btn-primary" id="btn-manual-attendance">
            ${icon('plus', { size: 15 })} Catat Presensi Manual
          </button>
        </div>
      </div>

      <!-- 4 Stats Cards -->
      <div class="stat-card-grid">
        <div class="stat-card">
          <div class="stat-info">
            <span class="stat-label">Hadir Tepat Waktu</span>
            <div class="stat-value text-success">${hadirCount}</div>
            <span class="stat-trend up" style="display: inline-flex; align-items: center; gap: 4px;">
              <span class="badge-dot" style="background:#10b981;"></span>
              Dalam toleransi shift
            </span>
          </div>
          <div class="stat-icon success">${icon('userCheck', { size: 24 })}</div>
        </div>

        <div class="stat-card">
          <div class="stat-info">
            <span class="stat-label">Terlambat</span>
            <div class="stat-value text-warning">${telatCount}</div>
            <span class="stat-trend down" style="display: inline-flex; align-items: center; gap: 4px;">
              <span class="badge-dot" style="background:#f59e0b;"></span>
              Masuk > 08:15 WIB
            </span>
          </div>
          <div class="stat-icon warning">${icon('clock', { size: 24 })}</div>
        </div>

        <div class="stat-card">
          <div class="stat-info">
            <span class="stat-label">Izin / Cuti</span>
            <div class="stat-value text-info">${cutiCount}</div>
            <span class="stat-trend neutral" style="display: inline-flex; align-items: center; gap: 4px;">
              <span class="badge-dot" style="background:#6366f1;"></span>
              Disetujui HR
            </span>
          </div>
          <div class="stat-icon info">${icon('calendar', { size: 24 })}</div>
        </div>

        <div class="stat-card">
          <div class="stat-info">
            <span class="stat-label">Alpha / Belum Absen</span>
            <div class="stat-value text-danger">${alphaCount}</div>
            <span class="stat-trend down" style="display: inline-flex; align-items: center; gap: 4px;">
              <span class="badge-dot" style="background:#ef4444;"></span>
              Tanpa keterangan
            </span>
          </div>
          <div class="stat-icon danger">${icon('alertCircle', { size: 24 })}</div>
        </div>
      </div>

      <!-- Live Stream & Table Section -->
      <div class="card" style="margin-bottom: 24px;">
        <div class="card-header">
          <div>
            <h3 class="card-title">Live Log Presensi Harian</h3>
            <p class="card-desc">Riwayat verifikasi kamera AI dan status koordinat GPS</p>
          </div>
          <div style="display: flex; gap: 8px;">
            <input type="date" id="filter-att-date" class="form-control" style="height: 36px; font-size: 13px;" value="${new Date().toISOString().split('T')[0]}" />
          </div>
        </div>

        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Karyawan</th>
                <th>Departemen</th>
                <th>Tanggal</th>
                <th>Jam Masuk</th>
                <th>Jam Keluar</th>
                <th>Lokasi & Radius GPS</th>
                <th>Metode Verifikasi</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${attendanceList.map(att => `
                <tr>
                  <td>
                    <div style="font-weight: 600; color: var(--text-main);">${att.name}</div>
                    <div style="font-size: 11px; color: var(--text-muted); font-family: monospace;">${att.employeeId}</div>
                  </td>
                  <td><span class="badge badge-neutral">${att.department || 'Operations'}</span></td>
                  <td>${formatDate(att.date)}</td>
                  <td><strong style="color: var(--primary-700); font-family: monospace;">${att.checkIn || att.clockIn || '--:--'}</strong></td>
                  <td><strong style="font-family: monospace;">${att.checkOut || att.clockOut || '--:--'}</strong></td>
                  <td style="font-size: 13px;">
                    <span style="color: var(--text-muted); margin-right: 4px;">${icon('mapPin', { size: 13 })}</span>
                    ${att.location || 'PT LVD Induction'}
                  </td>
                  <td>
                    <span class="badge ${(att.verifiedBy || '').includes('CNN') ? 'badge-primary' : 'badge-neutral'}" style="font-size: 11px;">
                      ${att.verifiedBy || 'Face ID CNN'}
                    </span>
                  </td>
                  <td>
                    <span class="badge ${
                      att.status === 'Hadir' ? 'badge-success' :
                      att.status === 'Terlambat' ? 'badge-warning' :
                      att.status === 'Cuti' ? 'badge-info' : 'badge-danger'
                    }">
                      <span class="badge-dot"></span>
                      ${att.status}
                    </span>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

export function initAttendancePage() {
  const exportBtn = document.getElementById('btn-export-attendance');
  const manualBtn = document.getElementById('btn-manual-attendance');

  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      window.print();
    });
  }

  if (manualBtn) {
    manualBtn.addEventListener('click', () => {
      const employees = store.getEmployees();
      const content = `
        <form id="manual-att-form">
          <div class="form-group">
            <label class="form-label">Pilih Karyawan</label>
            <select id="modal-att-emp" class="form-control" required>
              ${employees.map(e => `<option value="${e.id}|${e.name}|${e.department}">${e.name} (${e.id})</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Jam Masuk</label>
            <input type="time" id="modal-att-time" class="form-control" value="08:00" required />
          </div>
          <div class="form-group">
            <label class="form-label">Status Presensi</label>
            <select id="modal-att-status" class="form-control" required>
              <option value="Hadir">Hadir (Tepat Waktu)</option>
              <option value="Terlambat">Terlambat</option>
              <option value="Izin">Izin / Cuti</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Lokasi / Catatan HR</label>
            <input type="text" id="modal-att-note" class="form-control" value="Kantor Pusat - Input HR Manual" required />
          </div>
        </form>
      `;

      showModal({
        title: 'Input Presensi Manual',
        content,
        confirmText: 'Simpan Presensi ke Database',
        onConfirm: () => {
          const empVal = document.getElementById('modal-att-emp').value.split('|');
          const empId = empVal[0];
          const name = empVal[1];
          const department = empVal[2];
          const time = document.getElementById('modal-att-time').value;
          const status = document.getElementById('modal-att-status').value;
          const note = document.getElementById('modal-att-note').value;

          store.recordAttendance({
            employeeId: empId,
            name,
            department,
            checkIn: time,
            clockIn: time,
            checkOut: '--:--',
            clockOut: '--:--',
            status,
            location: note,
            verifiedBy: 'HR Manual Override'
          });

          showToast(`Presensi ${name} berhasil disimpan ke database`, 'success');
          setTimeout(() => window.location.reload(), 300);
          return true;
        }
      });
    });
  }
}
