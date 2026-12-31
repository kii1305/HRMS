/**
 * Payroll Management Page with Clean SVG Icons
 */
import { store } from '../store.js';
import { formatRupiah } from '../utils/format.js';
import { createPayrollChart } from '../components/chart-init.js';
import { showModal, showConfirmModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';
import { icon } from '../utils/icons.js';

function getCurrentPayrollPeriod() {
  return new Intl.DateTimeFormat('id-ID', {
    month: 'long',
    year: 'numeric'
  }).format(new Date());
}

export function renderPayrollPage() {
  const payrollList = store.getPayroll();
  const currentPeriod = payrollList[0]?.period || 'Belum ada data';
  const generationPeriod = getCurrentPayrollPeriod();

  const totalBase = payrollList.reduce((acc, p) => acc + (p.baseSalary || 0), 0);
  const totalAllowances = payrollList.reduce((acc, p) => acc + (p.allowanceTransport || 0) + (p.allowanceMeal || 0) + (p.overtime || 0), 0);
  const totalDeductions = payrollList.reduce((acc, p) => acc + (p.deductionTax || 0) + (p.deductionBPJS || 0), 0);
  const totalNet = payrollList.reduce((acc, p) => acc + (p.netSalary || 0), 0);

  return `
    <div class="payroll-page animate-fade-in">
      <div class="page-header-row">
        <div class="page-title-wrap">
          <div class="eyebrow">Kompensasi & Penggajian</div>
          <h1>Penggajian (Payroll)</h1>
          <p>Kalkulasi gaji pokok, tunjangan kehadiran, lembur, dan potongan pajak PPh 21 / BPJS.</p>
        </div>
        <div style="display: flex; gap: 10px; align-items: center;">
          <div class="badge badge-primary" style="font-size: 13px; padding: 6px 14px;">
            ${icon('calendar', { size: 14, style: 'margin-right: 4px;' })} Periode: ${currentPeriod}
          </div>
          <button class="btn btn-primary" id="btn-generate-payroll">
            ${icon('creditCard', { size: 15 })} Generate Payroll ${generationPeriod}
          </button>
        </div>
      </div>

      <!-- 4 KPI Stat Cards -->
      <div class="stat-card-grid">
        <div class="stat-card">
          <div class="stat-info">
            <span class="stat-label">Total Gaji Pokok</span>
            <div class="stat-value" style="font-size: 22px;">${formatRupiah(totalBase)}</div>
            <span class="stat-trend neutral">Alokasi anggaran dasar</span>
          </div>
          <div class="stat-icon primary">${icon('dollarSign', { size: 24 })}</div>
        </div>

        <div class="stat-card">
          <div class="stat-info">
            <span class="stat-label">Total Tunjangan & Lembur</span>
            <div class="stat-value" style="font-size: 22px;">${formatRupiah(totalAllowances)}</div>
            <span class="stat-trend up">Transport + Makan + Lembur</span>
          </div>
          <div class="stat-icon success">${icon('trendingUp', { size: 24 })}</div>
        </div>

        <div class="stat-card">
          <div class="stat-info">
            <span class="stat-label">Total Potongan Resmi</span>
            <div class="stat-value" style="font-size: 22px;">${formatRupiah(totalDeductions)}</div>
            <span class="stat-trend down">PPh 21 &amp; BPJS TK/Kes</span>
          </div>
          <div class="stat-icon warning">${icon('trendingDown', { size: 24 })}</div>
        </div>

        <div class="stat-card">
          <div class="stat-info">
            <span class="stat-label">Disbursement Bersih</span>
            <div class="stat-value text-primary" style="font-size: 22px;">${formatRupiah(totalNet)}</div>
            <span class="stat-trend up" style="display: inline-flex; align-items: center; gap: 4px;">
              ${icon('check', { size: 13, style: 'color: var(--success-600);' })} Siap Dicairkan
            </span>
          </div>
          <div class="stat-icon info">${icon('building', { size: 24 })}</div>
        </div>
      </div>

      <!-- Chart Component -->
      <div class="card" style="margin-bottom: 24px;">
        <div class="card-header">
          <div>
            <h3 class="card-title">Komposisi Beban Gaji per Departemen</h3>
            <p class="card-desc">Perbandingan gaji pokok vs tunjangan variabel per unit kerja</p>
          </div>
        </div>
        <div class="chart-canvas-container">
          ${payrollList.length
            ? '<canvas id="payroll-stacked-canvas"></canvas>'
            : '<div class="text-muted" style="text-align:center;padding:48px 16px;">Belum ada data payroll di database.</div>'}
        </div>
      </div>

      <!-- Table Section -->
      <div class="table-container">
        <div class="table-toolbar">
          <h3 class="card-title" style="margin: 0;">Rincian Penggajian Karyawan (${payrollList.length} Personel)</h3>
          <button class="btn btn-secondary btn-sm" onclick="window.print()">
            ${icon('printer', { size: 14 })} Cetak Laporan Gaji
          </button>
        </div>

        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Karyawan</th>
                <th>Departemen & Jabatan</th>
                <th>Gaji Pokok</th>
                <th>Tunjangan</th>
                <th>Lembur</th>
                <th>Potongan</th>
                <th>Gaji Bersih (THP)</th>
                <th>Status</th>
                <th style="text-align: right;">Slip Gaji</th>
              </tr>
            </thead>
            <tbody>
              ${payrollList.length ? payrollList.map(item => {
                const totalAllowance = (item.allowanceTransport || 0) + (item.allowanceMeal || 0);
                const totalDeduction = (item.deductionTax || 0) + (item.deductionBPJS || 0);

                return `
                  <tr>
                    <td>
                      <div style="font-weight: 600; color: var(--text-main);">${item.name}</div>
                      <div style="font-size: 11px; color: var(--text-muted); font-family: monospace;">${item.employeeId}</div>
                    </td>
                    <td>
                      <div style="font-size: 13px; color: var(--text-main); font-weight: 500;">${item.position}</div>
                      <div style="font-size: 11px; color: var(--text-muted);">${item.department}</div>
                    </td>
                    <td style="font-weight: 600;">${formatRupiah(item.baseSalary)}</td>
                    <td style="color: var(--success-700); font-weight: 500;">+${formatRupiah(totalAllowance)}</td>
                    <td style="color: var(--info-700); font-weight: 500;">+${formatRupiah(item.overtime || 0)}</td>
                    <td style="color: var(--danger-600); font-weight: 500;">-${formatRupiah(totalDeduction)}</td>
                    <td>
                      <strong style="color: var(--primary-700); font-size: 14px;">${formatRupiah(item.netSalary)}</strong>
                    </td>
                    <td>
                      <span class="badge ${item.status === 'Paid' ? 'badge-success' : 'badge-warning'}">
                        <span class="badge-dot"></span>
                        ${item.status}
                      </span>
                    </td>
                    <td style="text-align: right;">
                      <button class="btn btn-secondary btn-sm" data-view-payslip="${item.id}" style="padding: 4px 10px;">
                        ${icon('fileText', { size: 13 })} Slip
                      </button>
                    </td>
                  </tr>
                `;
              }).join('') : `
                <tr><td colspan="9" style="text-align:center;padding:32px;color:var(--text-muted);">Belum ada data payroll di database.</td></tr>
              `}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

export function initPayrollPage() {
  const generationPeriod = getCurrentPayrollPeriod();
  createPayrollChart('payroll-stacked-canvas', store.getPayroll());

  const genBtn = document.getElementById('btn-generate-payroll');
  if (genBtn) {
    genBtn.addEventListener('click', () => {
      showConfirmModal({
        title: 'Generate Payroll Batch',
        message: `Apakah Anda ingin mengkalkulasi dan mencatat batch penggajian untuk <strong>${generationPeriod}</strong> ke dalam database?`,
        confirmText: 'Generate Payroll',
        confirmClass: 'btn-primary',
        onConfirm: async () => {
          try {
            const count = await store.generatePayroll(generationPeriod);
            if (count > 0) {
              showToast(`Payroll ${generationPeriod} berhasil digenerate untuk ${count} karyawan`, 'success');
            } else {
              showToast('Tidak ada payroll baru. Periksa data karyawan, gaji pokok, dan periode payroll.', 'info');
            }
            window.location.reload();
          } catch (error) {
            showToast(`Payroll gagal dibuat: ${error.message}`, 'error');
          }
        }
      });
    });
  }

  // View Payslip Modal
  document.querySelectorAll('[data-view-payslip]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.viewPayslip;
      const item = store.getPayrollById(id);
      if (!item) return;

      const totalAllowance = (item.allowanceTransport || 0) + (item.allowanceMeal || 0);
      const totalDeduction = (item.deductionTax || 0) + (item.deductionBPJS || 0);

      const content = `
        <div style="font-family: inherit; line-height: 1.5;">
          <!-- Header Slip -->
          <div style="display: flex; justify-content: space-between; align-items: flex-start; padding-bottom: 14px; border-bottom: 2px solid var(--border-color); margin-bottom: 16px;">
            <div>
              <h3 style="margin: 0; font-size: 16px; font-weight: 800; color: var(--primary-700);">PT LVD INDUCTION INDONESIA</h3>
              <div style="font-size: 11px; color: var(--text-muted);">Alamat kantor contoh</div>
            </div>
            <div style="text-align: right;">
              <span class="badge badge-primary">SLIP GAJI RESMI</span>
              <div style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">Periode: ${item.period}</div>
            </div>
          </div>

          <!-- Employee Info Box -->
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; background: var(--gray-50); padding: 12px; border-radius: var(--radius-md); font-size: 12px; margin-bottom: 16px;">
            <div>Nama: <strong style="color: var(--text-main);">${item.name}</strong></div>
            <div>NIP: <strong style="color: var(--text-main); font-family: monospace;">${item.employeeId}</strong></div>
            <div>Departemen: <strong style="color: var(--text-main);">${item.department}</strong></div>
            <div>Jabatan: <strong style="color: var(--text-main);">${item.position}</strong></div>
          </div>

          <!-- Earnings vs Deductions Breakdown -->
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 18px; font-size: 13px;">
            <!-- Column 1: Penerimaan -->
            <div>
              <div style="font-weight: 700; color: var(--success-700); border-bottom: 1px solid var(--success-200); padding-bottom: 4px; margin-bottom: 8px;">
                PENGHASILAN (EARNINGS)
              </div>
              <div style="display: flex; justify-content: space-between; padding: 4px 0;">
                <span>Gaji Pokok:</span>
                <strong>${formatRupiah(item.baseSalary)}</strong>
              </div>
              <div style="display: flex; justify-content: space-between; padding: 4px 0;">
                <span>Tunj. Transportasi:</span>
                <strong>${formatRupiah(item.allowanceTransport)}</strong>
              </div>
              <div style="display: flex; justify-content: space-between; padding: 4px 0;">
                <span>Tunj. Makan:</span>
                <strong>${formatRupiah(item.allowanceMeal)}</strong>
              </div>
              <div style="display: flex; justify-content: space-between; padding: 4px 0;">
                <span>Upah Lembur:</span>
                <strong>${formatRupiah(item.overtime)}</strong>
              </div>
              <div style="display: flex; justify-content: space-between; border-top: 1px dashed var(--border-color); padding-top: 6px; margin-top: 6px; font-weight: 700;">
                <span>Subtotal Penghasilan:</span>
                <span style="color: var(--success-700);">${formatRupiah(item.baseSalary + totalAllowance)}</span>
              </div>
            </div>

            <!-- Column 2: Potongan -->
            <div>
              <div style="font-weight: 700; color: var(--danger-700); border-bottom: 1px solid var(--danger-200); padding-bottom: 4px; margin-bottom: 8px;">
                POTONGAN (DEDUCTIONS)
              </div>
              <div style="display: flex; justify-content: space-between; padding: 4px 0;">
                <span>PPh 21 (Pajak):</span>
                <strong>${formatRupiah(item.deductionTax)}</strong>
              </div>
              <div style="display: flex; justify-content: space-between; padding: 4px 0;">
                <span>BPJS Ketenagakerjaan:</span>
                <strong>${formatRupiah(Math.round(item.deductionBPJS * 0.6))}</strong>
              </div>
              <div style="display: flex; justify-content: space-between; padding: 4px 0;">
                <span>BPJS Kesehatan:</span>
                <strong>${formatRupiah(Math.round(item.deductionBPJS * 0.4))}</strong>
              </div>
              <div style="display: flex; justify-content: space-between; border-top: 1px dashed var(--border-color); padding-top: 6px; margin-top: 34px; font-weight: 700;">
                <span>Subtotal Potongan:</span>
                <span style="color: var(--danger-600);">${formatRupiah(totalDeduction)}</span>
              </div>
            </div>
          </div>

          <!-- Total Net Pay Box -->
          <div style="background: var(--primary-50); border: 1px solid var(--primary-200); border-radius: var(--radius-md); padding: 16px; display: flex; justify-content: space-between; align-items: center;">
            <div>
              <span style="font-size: 12px; font-weight: 600; color: var(--primary-700); text-transform: uppercase;">
                Gaji Bersih Diterima (Take Home Pay)
              </span>
              <div style="font-size: 11px; color: var(--text-muted);">Tercatat pada database payroll resmi PT LVD</div>
            </div>
            <div style="font-size: 22px; font-weight: 800; color: var(--primary-700);">
              ${formatRupiah(item.netSalary)}
            </div>
          </div>
        </div>
      `;

      showModal({
        title: 'Preview Slip Gaji Resmi',
        content,
        confirmText: 'Cetak Slip Gaji',
        cancelText: 'Tutup',
        onConfirm: () => {
          window.print();
        }
      });
    });
  });
}
