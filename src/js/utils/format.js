/**
 * Formatting Utilities for HRMS Enterprise
 */

/**
 * Format number to Indonesian Rupiah (IDR)
 * e.g. 8500000 -> "Rp 8.500.000"
 */
export function formatRupiah(amount) {
  if (amount === null || amount === undefined || isNaN(amount)) return 'Rp 0';
  return 'Rp ' + Number(amount).toLocaleString('id-ID');
}

/**
 * Format Date to Indonesian format
 * e.g. "2026-10-02" -> "02 Okt 2026"
 */
export function formatDate(dateStr, includeDay = false) {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  
  const options = {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  };
  if (includeDay) {
    options.weekday = 'long';
  }
  return d.toLocaleDateString('id-ID', options);
}

/**
 * Format Time string
 * e.g. "08:15" or Date -> "08:15 WIB"
 */
export function formatTime(timeVal) {
  if (!timeVal) return '--:--';
  if (typeof timeVal === 'string') {
    return timeVal.includes('WIB') ? timeVal : `${timeVal} WIB`;
  }
  if (timeVal instanceof Date) {
    const hours = String(timeVal.getHours()).padStart(2, '0');
    const mins = String(timeVal.getMinutes()).padStart(2, '0');
    return `${hours}:${mins} WIB`;
  }
  return String(timeVal);
}

/**
 * Format percentage
 * e.g. 0.892 -> "89.2%"
 */
export function formatPercent(value, decimals = 1) {
  if (value === null || value === undefined) return '0%';
  return (value * 100).toFixed(decimals) + '%';
}
