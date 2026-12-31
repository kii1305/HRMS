/**
 * Chart.js Initialization & Helpers
 */
import Chart from 'chart.js/auto';

export function createAttendanceTrendChart(canvasId, attendance) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;

  const monthlyRecords = new Map();
  attendance.forEach((record) => {
    const date = new Date(`${record.date}T00:00:00`);
    if (Number.isNaN(date.getTime())) return;

    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const month = monthlyRecords.get(key) || {
      date,
      total: 0,
      onTime: 0,
      late: 0
    };
    month.total += 1;
    if (record.status === 'Hadir') month.onTime += 1;
    if (record.status === 'Terlambat') month.late += 1;
    monthlyRecords.set(key, month);
  });
  const months = [...monthlyRecords.values()].sort((a, b) => a.date - b.date).slice(-12);
  const labels = months.map(({ date }) =>
    new Intl.DateTimeFormat('id-ID', { month: 'short', year: '2-digit' }).format(date)
  );
  const percentage = (count, total) => total ? Math.round((count / total) * 100) : 0;

  const ctx = canvas.getContext('2d');
  return new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Tepat Waktu (%)',
          data: months.map(({ onTime, total }) => percentage(onTime, total)),
          backgroundColor: 'rgba(37, 99, 235, 0.85)',
          borderRadius: 6
        },
        {
          label: 'Terlambat (%)',
          data: months.map(({ late, total }) => percentage(late, total)),
          backgroundColor: 'rgba(245, 158, 11, 0.85)',
          borderRadius: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          labels: { font: { family: 'Inter', size: 12 }, boxWidth: 12 }
        },
        tooltip: {
          backgroundColor: '#0f172a',
          titleFont: { family: 'Inter', weight: 'bold' },
          bodyFont: { family: 'Inter' },
          padding: 10,
          cornerRadius: 8
        }
      },
      scales: {
        x: {
          grid: { display: false }
        },
        y: {
          beginAtZero: true,
          max: 100,
          ticks: {
            callback: (v) => v + '%'
          },
          grid: { color: 'rgba(226, 232, 240, 0.6)' }
        }
      }
    }
  });
}

export function createDepartmentDonutChart(canvasId, departments) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;

  const labels = departments.map(d => d.name.split(' ')[0]);
  const data = departments.map(d => d.employeeCount);
  const colors = [
    '#2563eb', // Blue
    '#8b5cf6', // Violet
    '#10b981', // Green
    '#f59e0b', // Amber
    '#ef4444', // Red
    '#06b6d4'  // Cyan
  ];

  const ctx = canvas.getContext('2d');
  return new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: colors.slice(0, labels.length),
        borderWidth: 2,
        borderColor: '#ffffff',
        hoverOffset: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '68%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: { font: { family: 'Inter', size: 12 }, boxWidth: 10, padding: 14, usePointStyle: true }
        }
      }
    }
  });
}

export function createPayrollChart(canvasId, payroll) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;

  const byDepartment = new Map();
  payroll.forEach((record) => {
    const department = record.department || 'Tanpa departemen';
    const totals = byDepartment.get(department) || {
      baseSalary: 0,
      allowances: 0,
      overtime: 0
    };
    totals.baseSalary += Number(record.baseSalary) || 0;
    totals.allowances += (Number(record.allowanceTransport) || 0) + (Number(record.allowanceMeal) || 0);
    totals.overtime += Number(record.overtime) || 0;
    byDepartment.set(department, totals);
  });
  const entries = [...byDepartment.entries()];
  const toMillions = value => Math.round(value / 100000) / 10;

  const ctx = canvas.getContext('2d');
  return new Chart(ctx, {
    type: 'bar',
    data: {
      labels: entries.map(([department]) => department),
      datasets: [
        {
          label: 'Gaji Pokok',
          data: entries.map(([, totals]) => toMillions(totals.baseSalary)),
          backgroundColor: '#3b82f6',
          borderRadius: 4
        },
        {
          label: 'Tunjangan',
          data: entries.map(([, totals]) => toMillions(totals.allowances)),
          backgroundColor: '#10b981',
          borderRadius: 4
        },
        {
          label: 'Lembur',
          data: entries.map(([, totals]) => toMillions(totals.overtime)),
          backgroundColor: '#f59e0b',
          borderRadius: 4
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { stacked: true, grid: { display: false } },
        y: {
          stacked: true,
          ticks: { callback: (v) => 'Rp ' + v + 'M' },
          grid: { color: 'rgba(226, 232, 240, 0.6)' }
        }
      },
      plugins: {
        legend: { position: 'top', labels: { font: { family: 'Inter' } } }
      }
    }
  });
}
