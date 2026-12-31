/**
 * Web Dashboard Page with Clean Corporate SVG Icons
 */
import { store } from '../store.js';
import { formatPercent } from '../utils/format.js';
import { createAttendanceTrendChart, createDepartmentDonutChart } from '../components/chart-init.js';
import { showToast } from '../components/toast.js';
import { icon } from '../utils/icons.js';

export function renderDashboardPage() {
  const employees = store.getEmployees();
  const departments = store.getDepartments();
  const attendance = store.getAttendance();
  const leaves = store.getLeaves();
  const now = new Date();
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const attendanceToday = attendance.filter(record => record.date === todayKey);

  const totalEmployees = employees.length;
  const activeEmployees = employees.filter(e => e.status !== 'Resigned').length;
  const presentToday = attendanceToday.filter(a => a.status === 'Hadir' || a.status === 'Terlambat').length;
  const pendingLeaves = leaves.filter(l => l.status === 'Pending');

  // Recent 5 employees
  const recentEmployees = employees.slice(0, 5);

  return `
    <div class="dashboard-page animate-fade-in">
      <div class="page-header-row">
        <div class="page-title-wrap">
          <div class="eyebrow">Operasional HR & SDM</div>
          <h1>Dashboard Ringkasan</h1>
          <p>Selamat datang kembali! Berikut ikhtisar aktivitas kepegawaian PT LVD Induction Indonesia.</p>
        </div>
        <div style="display: flex; align-items: center; gap: 12px;">
          <div class="badge badge-neutral" style="font-size: 13px; padding: 6px 14px;">
            ${icon('calendar', { size: 14, style: 'margin-right: 4px;' })} ${new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(now)}
          </div>
          <button class="btn btn-primary" id="dashboard-export-btn">
            ${icon('download', { size: 15 })} Unduh Laporan Ringkas
          </button>
        </div>
      </div>

      <!-- 4 KPI Stat Cards -->
      <div class="stat-card-grid">
        <div class="stat-card">
          <div class="stat-info">
            <span class="stat-label">Total Karyawan</span>
            <div class="stat-value">${totalEmployees}</div>
            <div class="stat-trend neutral">
              <span class="text-muted">Sumber: database</span>
            </div>
          </div>
          <div class="stat-icon primary">${icon('users', { size: 24 })}</div>
        </div>

        <div class="stat-card">
          <div class="stat-info">
            <span class="stat-label">Karyawan Aktif</span>
            <div class="stat-value">${activeEmployees}</div>
            <div class="stat-trend neutral">
              <span class="text-muted">Sumber: database</span>
            </div>
          </div>
          <div class="stat-icon success">${icon('userCheck', { size: 24 })}</div>
        </div>

        <div class="stat-card">
          <div class="stat-info">
            <span class="stat-label">Kehadiran Hari Ini</span>
            <div class="stat-value">${presentToday}/${totalEmployees}</div>
            <div class="stat-trend neutral">
              <span style="display: inline-flex; align-items: center; gap: 4px;">
                <span class="badge-dot" style="background:#10b981;"></span>
                ${formatPercent(presentToday / (totalEmployees || 1), 0)}
              </span>
              <span class="text-muted">tingkat hadir</span>
            </div>
          </div>
          <div class="stat-icon warning">${icon('clock', { size: 24 })}</div>
        </div>

        <div class="stat-card">
          <div class="stat-info">
            <span class="stat-label">Pengajuan Cuti</span>
            <div class="stat-value">${pendingLeaves.length}</div>
            <div class="stat-trend ${pendingLeaves.length > 0 ? 'down' : 'up'}">
              ${pendingLeaves.length > 0 
                ? `<span class="badge badge-warning text-xs">${icon('alertTriangle', { size: 12 })} Butuh Review</span>`
                : `<span class="badge badge-success text-xs">${icon('check', { size: 12 })} Terkendali</span>`}
            </div>
          </div>
          <div class="stat-icon danger">${icon('calendarCheck', { size: 24 })}</div>
        </div>
      </div>

      <!-- Charts Row -->
      <div class="grid grid-cols-3 gap-6" style="margin-bottom: 24px;">
        <div class="card" style="grid-column: span 2;">
          <div class="card-header">
            <div>
              <h3 class="card-title">Tren Kedisiplinan & Kehadiran</h3>
              <p class="card-desc">Ringkasan berdasarkan catatan presensi database</p>
            </div>
            <a href="#/attendance" class="btn btn-secondary btn-sm">Lihat Detail &rarr;</a>
          </div>
          <div class="chart-canvas-container">
            ${attendance.length
              ? '<canvas id="attendance-trend-canvas"></canvas>'
              : '<div class="text-muted" style="text-align:center;padding:48px 16px;">Belum ada data presensi di database.</div>'}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Distribusi Karyawan</h3>
              <p class="card-desc">Berdasarkan divisi departemen</p>
            </div>
          </div>
          <div class="chart-canvas-container" style="height: 250px;">
            ${departments.some(department => Number(department.employeeCount) > 0)
              ? '<canvas id="department-donut-canvas"></canvas>'
              : '<div class="text-muted" style="text-align:center;padding:48px 16px;">Belum ada data karyawan per departemen di database.</div>'}
          </div>
        </div>
      </div>

      <!-- Tables and Activity Row -->
      <div class="grid grid-cols-3 gap-6" style="margin-bottom: 24px;">
        <!-- Recent Employees -->
        <div class="card" style="grid-column: span 2;">
          <div class="card-header">
            <div>
              <h3 class="card-title">Karyawan Terbaru Terdaftar</h3>
              <p class="card-desc">Data personil yang tercatat pada master data</p>
            </div>
            <a href="#/employees" class="btn btn-secondary btn-sm">Kelola Semua &rarr;</a>
          </div>
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Karyawan</th>
                  <th>Departemen</th>
                  <th>Jabatan</th>
                  <th>Status</th>
                  <th style="text-align: right;">Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${recentEmployees.length ? recentEmployees.map(emp => `
                  <tr>
                    <td>
                      <div class="person-cell">
                        <div class="person-avatar">${emp.avatar}</div>
                        <div>
                          <div class="person-name">${emp.name}</div>
                          <div class="person-sub">${emp.id} &bull; ${emp.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style="font-size: 13px; color: var(--text-muted);">${emp.department}</td>
                    <td style="font-weight: 500;">${emp.position}</td>
                    <td>
                      <span class="badge ${emp.status === 'Tetap' ? 'badge-success' : 'badge-warning'}">
                        <span class="badge-dot"></span>
                        ${emp.status}
                      </span>
                    </td>
                    <td style="text-align: right;">
                      <a href="#/employee-form?id=${emp.id}" class="action-btn edit" title="Edit Data">
                        ${icon('edit', { size: 14 })}
                      </a>
                    </td>
                  </tr>
                `).join('') : `
                  <tr><td colspan="5" style="text-align:center;padding:32px;color:var(--text-muted);">Belum ada data karyawan di database.</td></tr>
                `}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Live Attendance Feed -->
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Presensi Real-time</h3>
              <p class="card-desc">Catatan presensi hari ini</p>
            </div>
            <span class="badge badge-neutral text-xs">Hari ini</span>
          </div>
          <div class="live-stream-list">
            ${attendanceToday.length ? attendanceToday.slice(0, 5).map(att => `
              <div class="stream-item">
                <div style="display: flex; align-items: center; gap: 10px;">
                  <span class="status-indicator ${att.status === 'Hadir' ? 'present' : att.status === 'Terlambat' ? 'late' : 'absent'}">
                    <span class="dot"></span>
                  </span>
                  <div>
                    <div style="font-weight: 600; font-size: 13px; color: var(--text-main);">${att.name}</div>
                    <div style="font-size: 11px; color: var(--text-muted);">${att.location || 'PT LVD Induction'}</div>
                  </div>
                </div>
                <div class="stream-time">${att.checkIn || att.clockIn || '08:00'}</div>
              </div>
            `).join('') : '<div class="text-muted" style="text-align:center;padding:24px 8px;">Belum ada presensi hari ini.</div>'}
          </div>
        </div>
      </div>

      <!-- Pending Leave Requests Action Cards -->
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">Persetujuan Cuti & Izin Mendesak</h3>
            <p class="card-desc">Pengajuan yang membutuhkan konfirmasi HR hari ini</p>
          </div>
          <a href="#/leaves" class="btn btn-secondary btn-sm">Lihat Semua (${leaves.length}) &rarr;</a>
        </div>

        ${pendingLeaves.length === 0 ? `
          <div style="text-align: center; padding: 40px 20px; color: var(--text-muted); font-size: 14px;">
            <div style="color: var(--success-500); margin-bottom: 8px;">
              ${icon('checkCircle', { size: 36 })}
            </div>
            <strong>Semua Bersih & Terkendali</strong>
            <p style="margin: 4px 0 0 0; font-size: 13px;">Tidak ada pengajuan cuti yang tertunda saat ini.</p>
          </div>
        ` : `
          <div class="grid grid-cols-2 gap-4">
            ${pendingLeaves.map(leave => `
              <div style="border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 18px; background: var(--gray-50); display: flex; flex-direction: column; justify-content: space-between; gap: 14px;">
                <div>
                  <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                    <div>
                      <strong style="color: var(--text-main); font-size: 15px;">${leave.name}</strong>
                      <div style="font-size: 12px; color: var(--text-muted);">${leave.department}</div>
                    </div>
                    <span class="badge badge-warning">${leave.type}</span>
                  </div>
                  <div style="margin: 10px 0; font-size: 13px; color: var(--text-main); display: flex; align-items: center; gap: 6px;">
                    ${icon('calendar', { size: 14, style: 'color: var(--text-muted);' })}
                    <span><strong>${leave.startDate}</strong> s/d <strong>${leave.endDate}</strong> (${leave.days || leave.daysCount || 1} hari)</span>
                  </div>
                  <p style="font-size: 13px; color: var(--text-muted); font-style: italic; margin: 0;">
                    "${leave.reason}"
                  </p>
                </div>
                <div style="display: flex; gap: 8px; justify-content: flex-end;">
                  <button class="btn btn-sm btn-outline-danger" onclick="window.rejectLeaveQuick('${leave.id}')">
                    ${icon('x', { size: 13 })} Tolak
                  </button>
                  <button class="btn btn-sm btn-success" onclick="window.approveLeaveQuick('${leave.id}')">
                    ${icon('check', { size: 13 })} Setujui
                  </button>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    </div>
  `;
}

export function initDashboardPage() {
  createAttendanceTrendChart('attendance-trend-canvas', store.getAttendance());
  createDepartmentDonutChart('department-donut-canvas', store.getDepartments());

  const exportBtn = document.getElementById('dashboard-export-btn');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      // Clean CSV export of summary
      const employees = store.getEmployees();
      const attendance = store.getAttendance();
      let csvContent = 'data:text/csv;charset=utf-8,';
      csvContent += 'LAPORAN RINGKASAN SDM PT LVD INDUCTION INDONESIA\n';
      csvContent += `Tanggal Cetak: ${new Date().toLocaleDateString('id-ID')}\n\n`;
      csvContent += 'ID Karyawan,Nama,Departemen,Jabatan,Status\n';
      employees.forEach(e => {
        csvContent += `"${e.id}","${e.name}","${e.department}","${e.position}","${e.status}"\n`;
      });
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `Ringkasan_SDM_LVD_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('Laporan ringkasan CSV berhasil diunduh', 'success');
    });
  }

  // Quick Action globals for inline buttons
  window.approveLeaveQuick = (id) => {
    store.updateLeaveStatus(id, 'Approved');
    showToast('Pengajuan cuti berhasil disetujui', 'success');
    setTimeout(() => window.location.reload(), 400);
  };

  window.rejectLeaveQuick = (id) => {
    const reason = prompt('Masukkan alasan penolakan cuti:', 'Kebutuhan operasional mendesak');
    if (reason) {
      store.updateLeaveStatus(id, 'Rejected', reason);
      showToast('Pengajuan cuti telah ditolak', 'info');
      setTimeout(() => window.location.reload(), 400);
    }
  };
}
