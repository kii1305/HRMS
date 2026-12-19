/**
 * Mobile App - Payslip (Slip Gaji Mobile) with Clean SVG Icons
 */
import { store } from '../../store.js';
import { formatRupiah } from '../../utils/format.js';
import { icon } from '../../utils/icons.js';

export function renderMobilePayslipPage() {
  const user = store.getCurrentUser() || { name: 'Demo Employee 001', id: 'EMP-001' };
  const payrollList = store.getPayroll();
  const myPayroll = payrollList.find(p => p.employeeId === user.id || p.name === user.name) || payrollList[0];

  return `
    <div class="mobile-app-container animate-fade-in">
      <header class="mobile-header">
        <div style="display: flex; align-items: center; gap: 10px;">
          <a href="#/m-home" style="font-size: 18px; color: var(--text-main); text-decoration: none; display: flex; align-items: center;">
            ${icon('chevronLeft', { size: 20 })}
          </a>
          <strong style="font-size: 16px;">Slip Gaji Digital</strong>
        </div>
        <button class="btn btn-secondary btn-sm" onclick="window.print()" style="display: flex; align-items: center; gap: 6px;">
          ${icon('download', { size: 14 })}
          <span>PDF</span>
        </button>
      </header>

      <div class="mobile-body">
        <!-- Month Selector -->
        <div style="display: flex; gap: 10px;">
          <select class="form-control" style="font-size: 13px; height: 38px;">
            <option selected>September 2026</option>
            <option>Agustus 2026</option>
            <option>Juli 2026</option>
          </select>
        </div>

        <!-- Payslip Card -->
        <div class="card" style="padding: 20px;">
          <div style="text-align: center; border-bottom: 1px solid var(--border-color); padding-bottom: 14px; margin-bottom: 16px;">
            <div style="font-size: 11px; font-weight: 700; color: var(--primary-700); text-transform: uppercase;">PT LVD Induction Indonesia</div>
            <h2 style="font-size: 18px; color: var(--text-main); margin: 2px 0;">SLIP GAJI KARYAWAN</h2>
            <span class="badge badge-success text-xs" style="margin-top: 6px;">
              ${icon('check', { size: 12 })} Sudah Ditransfer
            </span>
          </div>

          <!-- Total Highlight Box -->
          <div style="background: linear-gradient(135deg, var(--primary-50), #fff); border: 1px solid var(--primary-200); border-radius: var(--radius-lg); padding: 18px; text-align: center; margin-bottom: 20px;">
            <span style="font-size: 12px; color: var(--text-muted); font-weight: 600; text-transform: uppercase;">
              Total Gaji Bersih (THP)
            </span>
            <div style="font-size: 26px; font-weight: 800; color: var(--primary-700); margin-top: 4px;">
              ${formatRupiah(myPayroll.netSalary)}
            </div>
          </div>

          <!-- Itemized Breakdown -->
          <div style="display: flex; flex-direction: column; gap: 12px; font-size: 13px;">
            <strong style="font-size: 12px; color: var(--success-700); text-transform: uppercase; border-bottom: 1px solid var(--border-color); padding-bottom: 4px;">
              Penghasilan
            </strong>
            <div style="display: flex; justify-content: space-between;">
              <span style="color: var(--text-muted);">Gaji Pokok:</span>
              <strong>${formatRupiah(myPayroll.baseSalary)}</strong>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span style="color: var(--text-muted);">Tunjangan Transport:</span>
              <strong>${formatRupiah(myPayroll.allowanceTransport)}</strong>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span style="color: var(--text-muted);">Tunjangan Makan:</span>
              <strong>${formatRupiah(myPayroll.allowanceMeal)}</strong>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span style="color: var(--text-muted);">Upah Lembur:</span>
              <strong>${formatRupiah(myPayroll.overtime)}</strong>
            </div>

            <strong style="font-size: 12px; color: var(--danger-700); text-transform: uppercase; border-bottom: 1px solid var(--border-color); padding-bottom: 4px; margin-top: 8px;">
              Potongan
            </strong>
            <div style="display: flex; justify-content: space-between;">
              <span style="color: var(--text-muted);">Pajak PPh 21:</span>
              <span style="color: var(--danger-600); font-weight: 600;">-${formatRupiah(myPayroll.deductionTax)}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span style="color: var(--text-muted);">Iuran BPJS TK &amp; Kesehatan:</span>
              <span style="color: var(--danger-600); font-weight: 600;">-${formatRupiah(myPayroll.deductionBPJS)}</span>
            </div>
          </div>

          <div style="margin-top: 24px;">
            <button class="btn btn-secondary" style="width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px;" onclick="window.print()">
              ${icon('printer', { size: 15 })}
              <span>Cetak / Simpan PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function initMobilePayslipPage() {
  // Mobile payslip events
}
