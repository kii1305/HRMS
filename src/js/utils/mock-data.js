/**
 * Seed & Mock Data for HRMS Enterprise - PT LVD Induction Indonesia
 */

export const INITIAL_DEPARTMENTS = [
  { id: 'DEP001', code: 'PROD', name: 'Operations & Produksi', manager: 'Demo Manager A', employeeCount: 59, budget: 1200000000 },
  { id: 'DEP002', code: 'ENG', name: 'Engineering & R&D', manager: 'Demo Manager B', employeeCount: 28, budget: 850000000 },
  { id: 'DEP003', code: 'HRD', name: 'Human Resources & GA', manager: 'Demo Employee 008', employeeCount: 10, budget: 320000000 },
  { id: 'DEP004', code: 'FIN', name: 'Finance & Accounting', manager: 'Demo Manager C', employeeCount: 13, budget: 410000000 },
  { id: 'DEP005', code: 'MKT', name: 'Sales & Marketing', manager: 'Demo Manager D', employeeCount: 9, budget: 380000000 },
  { id: 'DEP006', code: 'IT', name: 'Information Technology', manager: 'Demo Manager E', employeeCount: 9, budget: 450000000 }
];

export const INITIAL_POSITIONS = [
  { id: 'POS001', title: 'HR Manager', department: 'Human Resources & GA', level: 'Manager', baseSalary: 15000000 },
  { id: 'POS002', title: 'HR Officer', department: 'Human Resources & GA', level: 'Staff', baseSalary: 7500000 },
  { id: 'POS003', title: 'Lead Software Engineer', department: 'Information Technology', level: 'Supervisor', baseSalary: 16000000 },
  { id: 'POS004', title: 'Fullstack Developer', department: 'Information Technology', level: 'Staff', baseSalary: 9500000 },
  { id: 'POS005', title: 'Senior Induction Engineer', department: 'Engineering & R&D', level: 'Senior Specialist', baseSalary: 14000000 },
  { id: 'POS006', title: 'Production Supervisor', department: 'Operations & Produksi', level: 'Supervisor', baseSalary: 11000000 },
  { id: 'POS007', title: 'CNC Machine Operator', department: 'Operations & Produksi', level: 'Staff', baseSalary: 6200000 },
  { id: 'POS008', title: 'Financial Analyst', department: 'Finance & Accounting', level: 'Staff', baseSalary: 8500000 },
  { id: 'POS009', title: 'Technical Sales Specialist', department: 'Sales & Marketing', level: 'Staff', baseSalary: 9000000 }
];

export const INITIAL_EMPLOYEES = [
  {
    id: 'EMP-001',
    name: 'Demo Employee 001',
    email: 'employee001@example.invalid',
    phone: '0000000000',
    gender: 'Laki-laki',
    birthDate: '1990-01-01',
    address: 'Alamat contoh 001',
    department: 'Information Technology',
    position: 'Fullstack Developer',
    joinDate: '2022-03-01',
    status: 'Tetap',
    role: 'employee',
    manager: 'Demo Manager E',
    emergencyContact: { name: 'Demo Contact A', relation: 'Istri', phone: '0000000000' },
    avatar: 'AP',
    leaveQuota: { annual: 8, sick: 11, special: 3 }
  },
  {
    id: 'EMP-002',
    name: 'Demo Employee 002',
    email: 'employee002@example.invalid',
    phone: '0000000000',
    gender: 'Perempuan',
    birthDate: '1990-01-01',
    address: 'Alamat contoh 002',
    department: 'Human Resources & GA',
    position: 'HR Officer',
    joinDate: '2023-01-15',
    status: 'Tetap',
    role: 'admin',
    manager: 'Demo Employee 008',
    emergencyContact: { name: 'Demo Contact B', relation: 'Suami', phone: '0000000000' },
    avatar: 'SR',
    leaveQuota: { annual: 10, sick: 12, special: 3 }
  },
  {
    id: 'EMP-003',
    name: 'Demo Employee 003',
    email: 'employee003@example.invalid',
    phone: '0000000000',
    gender: 'Laki-laki',
    birthDate: '1990-01-01',
    address: 'Alamat contoh 003',
    department: 'Operations & Produksi',
    position: 'Production Supervisor',
    joinDate: '2020-07-10',
    status: 'Tetap',
    role: 'employee',
    manager: 'Demo Manager A',
    emergencyContact: { name: 'Demo Contact C', relation: 'Istri', phone: '0000000000' },
    avatar: 'BS',
    leaveQuota: { annual: 6, sick: 14, special: 2 }
  },
  {
    id: 'EMP-004',
    name: 'Demo Employee 004',
    email: 'employee004@example.invalid',
    phone: '0000000000',
    gender: 'Perempuan',
    birthDate: '1990-01-01',
    address: 'Alamat contoh 004',
    department: 'Finance & Accounting',
    position: 'Financial Analyst',
    joinDate: '2022-09-01',
    status: 'Tetap',
    role: 'employee',
    manager: 'Demo Manager C',
    emergencyContact: { name: 'Demo Contact D', relation: 'Ayah', phone: '0000000000' },
    avatar: 'DA',
    leaveQuota: { annual: 12, sick: 14, special: 3 }
  },
  {
    id: 'EMP-005',
    name: 'Demo Employee 005',
    email: 'employee005@example.invalid',
    phone: '0000000000',
    gender: 'Laki-laki',
    birthDate: '1990-01-01',
    address: 'Alamat contoh 005',
    department: 'Operations & Produksi',
    position: 'CNC Machine Operator',
    joinDate: '2024-02-01',
    status: 'Kontrak',
    role: 'employee',
    manager: 'Demo Employee 003',
    emergencyContact: { name: 'Demo Contact E', relation: 'Ayah', phone: '0000000000' },
    avatar: 'RK',
    leaveQuota: { annual: 12, sick: 14, special: 3 }
  },
  {
    id: 'EMP-006',
    name: 'Demo Employee 006',
    email: 'employee006@example.invalid',
    phone: '0000000000',
    gender: 'Laki-laki',
    birthDate: '1990-01-01',
    address: 'Alamat contoh 006',
    department: 'Engineering & R&D',
    position: 'Senior Induction Engineer',
    joinDate: '2021-05-17',
    status: 'Tetap',
    role: 'employee',
    manager: 'Demo Manager B',
    emergencyContact: { name: 'Demo Contact G', relation: 'Istri', phone: '0000000000' },
    avatar: 'FH',
    leaveQuota: { annual: 7, sick: 10, special: 3 }
  },
  {
    id: 'EMP-007',
    name: 'Demo Employee 007',
    email: 'employee007@example.invalid',
    phone: '0000000000',
    gender: 'Perempuan',
    birthDate: '1990-01-01',
    address: 'Alamat contoh 007',
    department: 'Sales & Marketing',
    position: 'Technical Sales Specialist',
    joinDate: '2023-08-01',
    status: 'Probation',
    role: 'employee',
    manager: 'Demo Manager D',
    emergencyContact: { name: 'Demo Contact H', relation: 'Ibu', phone: '0000000000' },
    avatar: 'MI',
    leaveQuota: { annual: 4, sick: 14, special: 3 }
  },
  {
    id: 'EMP-008',
    name: 'Demo Employee 008',
    email: 'employee008@example.invalid',
    phone: '0000000000',
    gender: 'Laki-laki',
    birthDate: '1990-01-01',
    address: 'Alamat contoh 008',
    department: 'Human Resources & GA',
    position: 'HR Manager',
    joinDate: '2019-04-01',
    status: 'Tetap',
    role: 'admin',
    manager: 'Direksi',
    emergencyContact: { name: 'Demo Contact J', relation: 'Istri', phone: '0000000000' },
    avatar: 'AR',
    leaveQuota: { annual: 12, sick: 14, special: 3 }
  }
];

export const INITIAL_ATTENDANCE = [
  { id: 'ATT001', employeeId: 'EMP-001', name: 'Demo Employee 001', department: 'Information Technology', date: '2026-10-02', clockIn: '08:01', clockOut: '17:05', status: 'Hadir', location: 'Lokasi kerja contoh', verifiedBy: 'Face ID CNN' },
  { id: 'ATT002', employeeId: 'EMP-002', name: 'Demo Employee 002', department: 'Human Resources & GA', date: '2026-10-02', clockIn: '08:18', clockOut: '--:--', status: 'Terlambat', location: 'Kantor Pusat Lt. 3', verifiedBy: 'Face ID CNN' },
  { id: 'ATT003', employeeId: 'EMP-003', name: 'Demo Employee 003', department: 'Operations & Produksi', date: '2026-10-02', clockIn: '07:52', clockOut: '16:02', status: 'Hadir', location: 'Plant Workshop A', verifiedBy: 'Face ID CNN' },
  { id: 'ATT004', employeeId: 'EMP-004', name: 'Demo Employee 004', department: 'Finance & Accounting', date: '2026-10-02', clockIn: '08:04', clockOut: '17:10', status: 'Hadir', location: 'Kantor Pusat Lt. 2', verifiedBy: 'Face ID CNN' },
  { id: 'ATT005', employeeId: 'EMP-005', name: 'Demo Employee 005', department: 'Operations & Produksi', date: '2026-10-02', clockIn: '--:--', clockOut: '--:--', status: 'Alpha', location: '-', verifiedBy: '-' },
  { id: 'ATT006', employeeId: 'EMP-006', name: 'Demo Employee 006', department: 'Engineering & R&D', date: '2026-10-02', clockIn: '07:58', clockOut: '17:15', status: 'Hadir', location: 'Lab Induction 1', verifiedBy: 'Face ID CNN' },
  { id: 'ATT007', employeeId: 'EMP-007', name: 'Demo Employee 007', department: 'Sales & Marketing', date: '2026-10-02', clockIn: '--:--', clockOut: '--:--', status: 'Cuti', location: 'Luar Kota (Izin)', verifiedBy: 'Approval HR' },
  { id: 'ATT008', employeeId: 'EMP-008', name: 'Demo Employee 008', department: 'Human Resources & GA', date: '2026-10-02', clockIn: '07:45', clockOut: '17:30', status: 'Hadir', location: 'Kantor Pusat Lt. 3', verifiedBy: 'Face ID CNN' }
];

export const INITIAL_LEAVES = [
  {
    id: 'LEV001',
    employeeId: 'EMP-001',
    name: 'Demo Employee 001',
    department: 'Information Technology',
    type: 'Cuti Tahunan',
    startDate: '2026-10-05',
    endDate: '2026-10-07',
    daysCount: 3,
    reason: 'Keperluan acara keluarga di luar kota',
    status: 'Pending',
    appliedDate: '2026-10-01',
    attachment: null
  },
  {
    id: 'LEV002',
    employeeId: 'EMP-007',
    name: 'Demo Employee 007',
    department: 'Sales & Marketing',
    type: 'Izin Sakit',
    startDate: '2026-10-02',
    endDate: '2026-10-02',
    daysCount: 1,
    reason: 'Pemeriksaan kesehatan rawat jalan',
    status: 'Approved',
    appliedDate: '2026-10-01',
    attachment: 'Surat_Keterangan_Dokter_Maya.pdf'
  },
  {
    id: 'LEV003',
    employeeId: 'EMP-003',
    name: 'Demo Employee 003',
    department: 'Operations & Produksi',
    type: 'Cuti Tahunan',
    startDate: '2026-09-18',
    endDate: '2026-09-20',
    daysCount: 3,
    reason: 'Liburan tahunan keluarga',
    status: 'Approved',
    appliedDate: '2026-09-10',
    attachment: null
  },
  {
    id: 'LEV004',
    employeeId: 'EMP-005',
    name: 'Demo Employee 005',
    department: 'Operations & Produksi',
    type: 'Izin Pribadi',
    startDate: '2026-09-25',
    endDate: '2026-09-25',
    daysCount: 1,
    reason: 'Urusan administrasi kependudukan',
    status: 'Rejected',
    rejectReason: 'Jadwal shift produksi sedang padat, mohon ajukan minggu depan.',
    appliedDate: '2026-09-23',
    attachment: null
  }
];

export const INITIAL_PAYROLL = [
  {
    id: 'PAY-202609-001',
    employeeId: 'EMP-001',
    name: 'Demo Employee 001',
    department: 'Information Technology',
    position: 'Fullstack Developer',
    period: 'September 2026',
    baseSalary: 9500000,
    allowanceTransport: 600000,
    allowanceMeal: 800000,
    overtime: 650000,
    deductionTax: 450000,
    deductionBPJS: 380000,
    netSalary: 10720000,
    status: 'Paid',
    paidDate: '2026-09-28'
  },
  {
    id: 'PAY-202609-002',
    employeeId: 'EMP-002',
    name: 'Demo Employee 002',
    department: 'Human Resources & GA',
    position: 'HR Officer',
    period: 'September 2026',
    baseSalary: 7500000,
    allowanceTransport: 500000,
    allowanceMeal: 700000,
    overtime: 300000,
    deductionTax: 280000,
    deductionBPJS: 300000,
    netSalary: 8420000,
    status: 'Paid',
    paidDate: '2026-09-28'
  },
  {
    id: 'PAY-202609-003',
    employeeId: 'EMP-003',
    name: 'Demo Employee 003',
    department: 'Operations & Produksi',
    position: 'Production Supervisor',
    period: 'September 2026',
    baseSalary: 11000000,
    allowanceTransport: 700000,
    allowanceMeal: 900000,
    overtime: 1200000,
    deductionTax: 620000,
    deductionBPJS: 440000,
    netSalary: 12740000,
    status: 'Paid',
    paidDate: '2026-09-28'
  },
  {
    id: 'PAY-202609-004',
    employeeId: 'EMP-004',
    name: 'Demo Employee 004',
    department: 'Finance & Accounting',
    position: 'Financial Analyst',
    period: 'September 2026',
    baseSalary: 8500000,
    allowanceTransport: 500000,
    allowanceMeal: 750000,
    overtime: 200000,
    deductionTax: 350000,
    deductionBPJS: 340000,
    netSalary: 9260000,
    status: 'Paid',
    paidDate: '2026-09-28'
  },
  {
    id: 'PAY-202609-005',
    employeeId: 'EMP-006',
    name: 'Demo Employee 006',
    department: 'Engineering & R&D',
    position: 'Senior Induction Engineer',
    period: 'September 2026',
    baseSalary: 14000000,
    allowanceTransport: 800000,
    allowanceMeal: 1000000,
    overtime: 850000,
    deductionTax: 920000,
    deductionBPJS: 560000,
    netSalary: 15170000,
    status: 'Paid',
    paidDate: '2026-09-28'
  }
];

export const INITIAL_CLAIMS = [
  {
    id: 'CLM001',
    employeeId: 'EMP-001',
    name: 'Demo Employee 001',
    category: 'Transportasi Dinas',
    amount: 380000,
    date: '2026-09-28',
    description: 'Kunjungan implementasi server ke pusat data contoh',
    receipt: 'receipt_toll_taxi.jpg',
    status: 'Approved',
    approvedAmount: 380000
  },
  {
    id: 'CLM002',
    employeeId: 'EMP-007',
    name: 'Demo Employee 007',
    category: 'Jamuan Klien & Meeting',
    amount: 650000,
    date: '2026-09-29',
    description: 'Meeting teknis dengan perwakilan klien perusahaan klien contoh',
    receipt: 'struk_lunch_meeting.jpg',
    status: 'Pending',
    approvedAmount: null
  },
  {
    id: 'CLM003',
    employeeId: 'EMP-006',
    name: 'Demo Employee 006',
    category: 'Alat & Komponen Lab',
    amount: 1250000,
    date: '2026-09-20',
    description: 'Penggantian sensor termokopel darurat mesin induction #3',
    receipt: 'invoice_sensor_part.pdf',
    status: 'Approved',
    approvedAmount: 1250000
  }
];

export const INITIAL_SETTINGS = {
  companyName: 'PT LVD Induction Indonesia',
  companyAddress: 'Alamat kantor contoh',
  workingHours: {
    workDays: 'Senin - Jumat',
    shiftMorning: '08:00 - 17:00 WIB',
    shiftEvening: '16:00 - 00:00 WIB',
    shiftNight: '00:00 - 08:00 WIB',
    lateToleranceMinutes: 15
  },
  payrollRules: {
    taxRatePPh21: 5,
    bpjsKesehatanRate: 1,
    bpjsKetenagakerjaanRate: 2,
    overtimeRatePerHour: 55000
  },
  notifications: {
    emailAlerts: true,
    leaveApprovalNotification: true,
    dailyAttendanceReport: true
  }
};
