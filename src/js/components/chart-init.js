/**
 * Chart.js Initialization & Helpers
 */
import Chart from 'chart.js/auto';

export function createAttendanceTrendChart(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;

  const ctx = canvas.getContext('2d');
  return new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt'],
      datasets: [
        {
          label: 'Tepat Waktu (%)',
          data: [92, 94, 91, 95, 93, 89, 94, 96, 95, 93],
          backgroundColor: 'rgba(37, 99, 235, 0.85)',
          borderRadius: 6
        },
        {
          label: 'Terlambat (%)',
          data: [6, 4, 7, 3, 5, 8, 4, 3, 4, 5],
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

export function createPayrollChart(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;

  const ctx = canvas.getContext('2d');
  return new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Produksi', 'Engineering', 'HR & GA', 'Finance', 'Marketing', 'IT'],
      datasets: [
        {
          label: 'Gaji Pokok',
          data: [360, 290, 85, 110, 80, 105],
          backgroundColor: '#3b82f6',
          borderRadius: 4
        },
        {
          label: 'Tunjangan',
          data: [75, 55, 18, 22, 16, 24],
          backgroundColor: '#10b981',
          borderRadius: 4
        },
        {
          label: 'Lembur',
          data: [42, 28, 5, 8, 4, 12],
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
