/**
 * Reports & Attendance Analytics Page with Clean SVG Icons
 */
import { store } from '../store.js';
import { formatDate } from '../utils/format.js';
import Chart from 'chart.js/auto';
import { icon } from '../utils/icons.js';

export function renderReportsPage() {
  const departments = store.getDepartments();
  const attendance = store.getAttendance();
  const employees = store.getEmployees();
  const now = new Date();
  const currentYear = now.getFullYear();
  const monthName = new Intl.DateTimeFormat('id-ID', { month: 'long' }).format(now);
  const quarter = Math.floor(now.getMonth() / 3) + 1;
  const onTimeCount = attendance.filter(record => record.status === 'Hadir').length;
  const lateCount = attendance.filter(record => record.status === 'Terlambat').length;
  const leaveCount = attendance.filter(record => ['Izin', 'Cuti'].includes(record.status)).length;
  const absentCount = attendance.filter(record => record.status === 'Alpha').length;
  const departmentByEmployeeId = new Map(employees.map(employee => [employee.id, employee.department]));
  const departmentAttendance = departments.map(department => {
    const records = attendance.filter(record =>
      (record.department || departmentByEmployeeId.get(record.employeeId)) === department.name
    );
    const onTime = records.filter(record => record.status === 'Hadir').length;
    return {
      name: department.name,
      count: records.length,
      score: records.length ? Math.round((onTime / records.length) * 100) : null
    };
  });

  return `
    <div class="reports-page animate-fade-in">
      <div class="page-header-row">
        <div class="page-title-wrap">
          <div class="eyebrow">Pusat Laporan &amp; Analitik</div>
          <h1>Laporan Kehadiran &amp; Disiplin</h1>
          <p>Rekapitulasi rasio kehadiran, keterlambatan shift, dan tren absensi berkala.</p>
        </div>
        <div style="display: flex; gap: 10px;">
          <button class="btn btn-secondary" onclick="window.print()">
            ${icon('printer', { size: 15 })} Cetak Dokumen
          </button>
          <button class="btn btn-primary" id="btn-export-csv">
            ${icon('download', { size: 15 })} Ekspor ke CSV / Excel
          </button>
        </div>
      </div>

      <!-- Filter Controls Panel -->
      <div class="card" style="margin-bottom: 24px;">
        <div style="display: flex; gap: 16px; flex-wrap: wrap; align-items: flex-end;">
          <div class="form-group" style="margin-bottom: 0; min-width: 180px;">
            <label class="form-label">Rentang Waktu</label>
            <select id="report-period-select" class="form-control">
              <option value="today">Hari Ini</option>
              <option value="week">Minggu Ini</option>
              <option value="month" selected>Bulan Ini (${monthName} ${currentYear})</option>
              <option value="quarter">Kuartal ${quarter} ${currentYear}</option>
              <option value="year">Tahun ${currentYear} Penuh</option>
            </select>
          </div>

          <div class="form-group" style="margin-bottom: 0; min-width: 200px;">
            <label class="form-label">Filter Departemen</label>
            <select id="report-dept-select" class="form-control">
              <option value="">Semua Departemen</option>
              ${departments.map(d => `<option value="${d.name}">${d.name}</option>`).join('')}
            </select>
          </div>

          <div class="form-group" style="margin-bottom: 0; min-width: 160px;">
            <label class="form-label">Status Presensi</label>
            <select id="report-status-select" class="form-control">
              <option value="">Semua Status</option>
              <option value="Hadir">Hadir</option>
              <option value="Terlambat">Terlambat</option>
              <option value="Cuti">Izin / Cuti</option>
              <option value="Alpha">Alpha</option>
            </select>
          </div>

          <button class="btn btn-secondary" style="height: 44px;" id="btn-filter-apply">
            ${icon('filter', { size: 14 })} Terapkan Filter
          </button>
        </div>
      </div>

      <!-- 5 Summary KPI Cards -->
      <div class="stat-card-grid" style="grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));">
        <div class="stat-card">
          <div class="stat-info">
            <span class="stat-label">Total Kehadiran</span>
            <div class="stat-value">${attendance.length}</div>
            <span class="stat-trend neutral">Catatan di database</span>
          </div>
          <div class="stat-icon primary">${icon('users', { size: 22 })}</div>
        </div>

        <div class="stat-card">
          <div class="stat-info">
            <span class="stat-label">Tepat Waktu</span>
            <div class="stat-value text-success">${onTimeCount}</div>
            <span class="stat-trend neutral">Status hadir</span>
          </div>
          <div class="stat-icon success">${icon('userCheck', { size: 22 })}</div>
        </div>

        <div class="stat-card">
          <div class="stat-info">
            <span class="stat-label">Terlambat</span>
            <div class="stat-value text-warning">${lateCount}</div>
            <span class="stat-trend neutral">Status terlambat</span>
          </div>
          <div class="stat-icon warning">${icon('clock', { size: 22 })}</div>
        </div>

        <div class="stat-card">
          <div class="stat-info">
            <span class="stat-label">Izin / Cuti</span>
            <div class="stat-value text-info">${leaveCount}</div>
            <span class="stat-trend neutral">Status izin/cuti</span>
          </div>
          <div class="stat-icon info">${icon('calendar', { size: 22 })}</div>
        </div>

        <div class="stat-card">
          <div class="stat-info">
            <span class="stat-label">Alpha</span>
            <div class="stat-value text-danger">${absentCount}</div>
            <span class="stat-trend neutral">Status alpha</span>
          </div>
          <div class="stat-icon danger">${icon('alertCircle', { size: 22 })}</div>
        </div>
      </div>

      <!-- Trend Chart & Discipline Comparison -->
      <div class="grid grid-cols-3 gap-6" style="margin-bottom: 24px;">
        <div class="card" style="grid-column: span 2;">
          <div class="card-header">
            <div>
              <h3 class="card-title">Grafik Performa Kehadiran (30 Hari Terakhir)</h3>
              <p class="card-desc">Tingkat kepatuhan jam kerja operasional pabrik dan kantor</p>
            </div>
          </div>
          <div class="chart-canvas-container">
            ${attendance.length
              ? '<canvas id="report-line-canvas"></canvas>'
              : '<div class="text-muted" style="text-align:center;padding:48px 16px;">Belum ada data presensi di database.</div>'}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Ranking Disiplin Divisi</h3>
              <p class="card-desc">Persentase ketepatan waktu per unit</p>
            </div>
          </div>
          <div style="display: flex; flex-direction: column; gap: 14px;">
            ${departmentAttendance.length ? departmentAttendance.map(({ name, count, score }) => {
              return `
                <div>
                  <div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 4px;">
                    <strong style="color: var(--text-main);">${name}</strong>
                    <span style="font-weight: 700; color: ${score === null ? 'var(--text-muted)' : score >= 95 ? 'var(--success-700)' : 'var(--warning-700)'};">${score === null ? 'Belum ada data' : `${score}% (${count} catatan)`}</span>
                  </div>
                  ${score === null ? '' : `<div style="width: 100%; height: 6px; background: var(--gray-200); border-radius: var(--radius-full); overflow: hidden;">
                    <div style="width: ${score}%; height: 100%; background: ${score >= 95 ? 'var(--success-500)' : 'var(--warning-500)'}; border-radius: var(--radius-full);"></div>
                  </div>`}
                </div>
              `;
            }).join('') : '<div class="text-muted">Belum ada data departemen di database.</div>'}
          </div>
        </div>
      </div>

      <!-- Detail Rekap Table -->
      <div class="table-container">
        <div class="table-toolbar">
          <h3 class="card-title" style="margin: 0;">Log Rekapitulasi Presensi Karyawan</h3>
          <span style="font-size: 13px; color: var(--text-muted);">Tersinkronisasi dengan Database</span>
        </div>
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Karyawan</th>
                <th>Departemen</th>
                <th>Tanggal</th>
                <th>Jam Masuk</th>
                <th>Jam Keluar</th>
                <th>Toleransi</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${attendance.length ? attendance.map(a => `
                <tr>
                  <td style="font-family: monospace; font-weight: 600;">${a.employeeId}</td>
                  <td style="font-weight: 600;">${a.name}</td>
                  <td><span class="badge badge-neutral">${a.department || departmentByEmployeeId.get(a.employeeId) || '—'}</span></td>
                  <td>${formatDate(a.date)}</td>
                  <td><strong style="color: var(--primary-700); font-family: monospace;">${a.checkIn || a.clockIn || '--:--'}</strong></td>
                  <td><strong style="font-family: monospace;">${a.checkOut || a.clockOut || '--:--'}</strong></td>
                  <td style="font-size: 12px; color: var(--text-muted);">${a.status === 'Terlambat' ? 'Terlambat' : '—'}</td>
                  <td>
                    <span class="badge ${a.status === 'Hadir' ? 'badge-success' : a.status === 'Terlambat' ? 'badge-warning' : 'badge-danger'}">
                      <span class="badge-dot"></span>
                      ${a.status}
                    </span>
                  </td>
                </tr>
              `).join('') : '<tr><td colspan="8" style="text-align:center;padding:32px;color:var(--text-muted);">Belum ada data presensi di database.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

export function initReportsPage() {
  const canvas = document.getElementById('report-line-canvas');
  if (canvas) {
    const byDate = new Map();
    store.getAttendance().forEach(record => {
      if (!record.date) return;
      byDate.set(record.date, (byDate.get(record.date) || 0) + 1);
    });
    const entries = [...byDate.entries()].sort(([a], [b]) => a.localeCompare(b)).slice(-30);
    const ctx = canvas.getContext('2d');
    new Chart(ctx, {
      type: 'line',
      data: {
        labels: entries.map(([date]) => formatDate(date)),
        datasets: [
          {
            label: 'Catatan presensi',
            data: entries.map(([, count]) => count),
            borderColor: '#2563eb',
            backgroundColor: 'rgba(37, 99, 235, 0.1)',
            fill: true,
            tension: 0.35,
            borderWidth: 3,
            pointBackgroundColor: '#2563eb',
            pointRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            ticks: { precision: 0 },
            grid: { color: 'rgba(226, 232, 240, 0.6)' }
          },
          x: { grid: { display: false } }
        }
      }
    });
  }

  const exportBtn = document.getElementById('btn-export-csv');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const attendance = store.getAttendance();
      let csv = 'ID,Nama,Departemen,Tanggal,Jam Masuk,Jam Keluar,Status\n';
      attendance.forEach(a => {
        csv += `"${a.employeeId}","${a.name}","${a.department || ''}","${a.date}","${a.checkIn || a.clockIn || ''}","${a.checkOut || a.clockOut || ''}","${a.status}"\n`;
      });

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `Rekap_Kehadiran_PT_LVD_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });
  }
}
