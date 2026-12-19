# PERANCANGAN HRMS — HUMAN RESOURCE MANAGEMENT SYSTEM

## 1. Identitas Project

| Komponen | Keterangan |
|---|---|
| Nama Sistem | **HRMS Enterprise** |
| Nama Lengkap | Human Resource Management System |
| Perusahaan | **PT LVD Induction Indonesia** |
| Mata Kuliah | Pemrograman Web 2 (Client-Side Programming) |
| Topik | Aplikasi Kepegawaian & SDM (HRMS) |
| Pendekatan UI | Material Design 3 |
| Teknologi | HTML5, CSS3, JavaScript |
| Sumber Data | Mock Data / Client-Side |
| Periode Data | **2026** |

> **Catatan:** Project ini berfokus pada pengembangan antarmuka dan interaktivitas client-side. Data yang ditampilkan merupakan data simulasi (mock data) dan belum terhubung ke database/server.

---

## 2. Deskripsi Sistem

HRMS (Human Resource Management System) merupakan rancangan Admin Panel yang ditujukan untuk membantu administrator atau bagian Human Resources dalam mengelola informasi kepegawaian secara terstruktur.

Sistem mencakup pengelolaan data karyawan, departemen, jabatan, kehadiran, pengajuan cuti, dan laporan kehadiran. Dashboard digunakan untuk memberikan ringkasan informasi kepegawaian dan aktivitas HR secara cepat.

Pada tahap tugas ini, sistem dikembangkan menggunakan teknologi client-side sehingga proses pengelolaan data disimulasikan menggunakan mock data dan JavaScript.

---

## 3. Latar Belakang

Pengelolaan data kepegawaian melibatkan berbagai informasi, seperti identitas karyawan, departemen, jabatan, status pekerjaan, kehadiran, dan cuti. Informasi tersebut perlu ditampilkan secara terstruktur agar administrator dapat melakukan pemantauan dan pengelolaan data secara lebih mudah.

HRMS dirancang sebagai sebuah antarmuka terpusat yang membantu administrator melihat ringkasan kondisi kepegawaian, mengelola data karyawan, memantau kehadiran, serta melihat laporan.

Dalam project ini, fokus pengembangan berada pada sisi **client-side programming**, sehingga antarmuka dibuat menyerupai aplikasi HRMS yang dapat digunakan untuk demonstrasi tanpa membutuhkan database server.

---

## 4. Tujuan Perancangan

Perancangan HRMS memiliki tujuan:

1. Menyediakan antarmuka Admin Panel yang terstruktur dan mudah dipahami.
2. Menampilkan ringkasan informasi kepegawaian melalui Dashboard.
3. Mempermudah pengelolaan data karyawan melalui tabel dan form.
4. Menampilkan informasi kehadiran dan pengajuan cuti.
5. Menyediakan laporan kehadiran dalam bentuk ringkasan, grafik, dan tabel.
6. Menerapkan prinsip responsive web design.
7. Menerapkan interaktivitas client-side menggunakan JavaScript.

---

# 5. Aktor Sistem

## 5.1 Admin / HR

Admin atau HR merupakan pengguna utama Admin Panel.

Hak akses yang dirancang:

- Login ke Admin Panel.
- Melihat Dashboard.
- Mengelola data karyawan.
- Melihat data departemen.
- Melihat data jabatan.
- Melihat data kehadiran.
- Melihat pengajuan cuti.
- Melihat laporan kehadiran.
- Melakukan pencarian dan filtering data.
- Melakukan aksi tambah, edit, detail, dan hapus pada data yang tersedia.

---

# 6. Arsitektur Informasi

## 6.1 Struktur Sidebar

```text
HRMS Enterprise
│
├── Dashboard
│
├── Master Data
│   ├── Data Karyawan
│   ├── Departemen
│   └── Jabatan
│
├── Manajemen SDM
│   ├── Kehadiran
│   └── Pengajuan Cuti
│
├── Laporan
│   └── Laporan Kehadiran
│
├── Pengaturan
│   └── Profil Admin
│
└── Keluar
```

## 6.2 Halaman yang Diimplementasikan

Minimal empat halaman yang menjadi fokus implementasi:

| Halaman | Fungsi |
|---|---|
| Dashboard | Ringkasan statistik dan aktivitas HR |
| Data Karyawan | Menampilkan dan mengelola data karyawan |
| Form Karyawan | Input/edit data karyawan |
| Laporan Kehadiran | Rekap dan visualisasi data kehadiran |

Menu Departemen, Jabatan, Kehadiran, Pengajuan Cuti, dan Profil Admin tetap dicantumkan sebagai bagian dari arsitektur informasi, tetapi tidak menjadi halaman utama pada scope tugas.

---

# 7. User Flow

## 7.1 Alur Login

```mermaid
flowchart TD
    A[Halaman Login] --> B{Validasi Username & Password}
    B -- Valid --> C[Dashboard]
    B -- Tidak Valid --> D[Tampilkan Pesan Error]
    D --> A
```

## 7.2 Alur Pengelolaan Data Karyawan

```mermaid
flowchart TD
    A[Dashboard] --> B[Data Karyawan]
    B --> C[Tabel Data]
    C --> D{Aksi}
    D --> E[Tambah Karyawan]
    D --> F[Detail Karyawan]
    D --> G[Edit Karyawan]
    D --> H[Hapus Karyawan]
    E --> I[Form Karyawan]
    I --> J[Validasi Input]
    J --> K[Simpan Mock Data]
    K --> C
    G --> I
    H --> L[Modal Konfirmasi]
    L --> M[Hapus Mock Data]
    M --> C
    F --> C
```

## 7.3 Alur Laporan

```mermaid
flowchart TD
    A[Dashboard] --> B[Laporan Kehadiran]
    B --> C[Pilih Periode]
    C --> D[Pilih Departemen / Karyawan]
    D --> E[Filter Data]
    E --> F[Tampilkan Ringkasan]
    F --> G[Grafik Kehadiran]
    G --> H[Tabel Rekap]
    H --> I[Print / Export Client-Side]
```

---

# 8. ERD Sederhana

Meskipun project menggunakan mock data dan belum terhubung database, ERD digunakan untuk menggambarkan struktur logis data yang menjadi dasar rancangan antarmuka.

```mermaid
erDiagram

    ADMIN {
        int id_admin PK
        string nama
        string username
        string password
        string role
    }

    KARYAWAN {
        int id_karyawan PK
        string nama
        string email
        string no_telepon
        string jenis_kelamin
        date tanggal_lahir
        text alamat
        date tanggal_masuk
        string status_karyawan
        int id_departemen FK
        int id_jabatan FK
    }

    DEPARTEMEN {
        int id_departemen PK
        string nama_departemen
        string deskripsi
    }

    JABATAN {
        int id_jabatan PK
        string nama_jabatan
        string level_jabatan
    }

    ABSENSI {
        int id_absensi PK
        int id_karyawan FK
        date tanggal
        time jam_masuk
        time jam_keluar
        string status_kehadiran
    }

    CUTI {
        int id_cuti PK
        int id_karyawan FK
        date tanggal_mulai
        date tanggal_selesai
        string jenis_cuti
        string alasan
        string status_pengajuan
        int id_admin FK
    }

    DEPARTEMEN ||--o{ KARYAWAN : memiliki
    JABATAN ||--o{ KARYAWAN : memiliki
    KARYAWAN ||--o{ ABSENSI : memiliki
    KARYAWAN ||--o{ CUTI : mengajukan
    ADMIN ||--o{ CUTI : memproses
```

---

# 9. Data Mock yang Digunakan

## 9.1 Identitas Organisasi

**Perusahaan:** PT LVD Induction Indonesia  
**Produk:** HRMS Enterprise  
**Periode operasional:** 2026

## 9.2 Contoh Data Karyawan

| ID | Nama | Departemen | Jabatan | Status |
|---|---|---|---|---|
| EMP001 | Demo Employee 001 | Information Technology | Software Developer | Aktif |
| EMP002 | Demo Employee 002 | Finance & Accounting | Accountant | Aktif |
| EMP003 | Demo Employee 003 | Operations | Operations Supervisor | Aktif |
| EMP004 | Demo Employee 010 | Marketing & Sales | Marketing Specialist | Probation |
| EMP005 | Demo Employee 011 | Human Resources | HR Staff | Aktif |
| EMP006 | Maya Lestari | Operations | Operations Staff | Aktif |
| EMP007 | Demo Manager D | Information Technology | IT Support | Aktif |

## 9.3 Departemen

- Information Technology
- Operations
- Finance & Accounting
- Marketing & Sales
- Human Resources

## 9.4 Status Karyawan

- Aktif
- Probation
- Tidak Aktif

## 9.5 Status Kehadiran

- Hadir (Tepat Waktu)
- Terlambat
- Izin
- Cuti
- Tidak Hadir (Alpha)

---

# 10. Konsep UI/UX

## 10.1 Pendekatan Visual

Project menggunakan pendekatan **Material Design 3** dengan karakteristik:

- Clean
- Modern
- Profesional
- Konsisten
- Data-oriented
- Responsive
- Fokus pada keterbacaan

Struktur utama halaman:

```text
┌───────────────────────────────────────────────────────┐
│ Header / Topbar                                       │
├────────────────┬──────────────────────────────────────┤
│                │                                      │
│                │                                      │
│    Sidebar     │             Content                  │
│                │                                      │
│                │                                      │
│                │                                      │
└────────────────┴──────────────────────────────────────┘
```

---

# 11. Design System

## 11.1 Color Palette

| Token | HEX | Penggunaan |
|---|---|---|
| Primary | `#2563EB` | Tombol utama, active menu, link |
| Primary Dark | `#1D4ED8` | Hover / active state |
| Background | `#F8FAFC` | Background halaman |
| Surface | `#FFFFFF` | Card, table, form |
| Text Primary | `#0F172A` | Judul dan teks utama |
| Text Secondary | `#64748B` | Teks pendukung |
| Border | `#E2E8F0` | Border dan divider |
| Success | `#16A34A` | Status aktif / berhasil |
| Warning | `#D97706` | Peringatan / probation |
| Error | `#DC2626` | Error / delete |

## 11.2 Typography

**Font:** Inter

| Style | Size | Weight |
|---|---:|---:|
| Page Title | 28 px | 700 |
| Section Title | 20 px | 600 |
| Body | 14–16 px | 400 |
| Caption | 12 px | 400 |
| Button | 14 px | 500 |

## 11.3 Spacing

Sistem spacing berbasis kelipatan 4 px:

```text
4 px
8 px
12 px
16 px
24 px
32 px
48 px
```

## 11.4 Border Radius

```text
8 px  → control kecil / badge
12 px → input / button / card
16 px → container besar
```

---

# 12. Reusable Components

Komponen reusable yang dirancang di Figma:

```text
Navigation
├── Sidebar
├── Header
└── Breadcrumb

Controls
├── Button / Primary
├── Button / Secondary
├── Button / Danger
├── Search
├── Select
└── Date Range

Data
├── KPI Card
├── Data Table
├── Status Badge
├── Pagination
└── Activity Item

Form
├── Text Input
├── Select Input
├── Textarea
├── Radio
└── Date Input

Feedback
├── Modal Confirmation
├── Toast
├── Alert
└── Empty State

Charts
├── Attendance Chart Container
└── Department Distribution Chart
```

Komponen dibuat reusable agar perubahan pada komponen utama dapat diterapkan secara konsisten pada halaman lain.

---

# 13. Rancangan Halaman

## 13.1 Dashboard

Komponen utama:

- Sidebar
- Header
- Breadcrumb
- Page title
- 4 KPI cards
- Attendance trend chart
- Department distribution chart
- Recent activities

KPI yang ditampilkan:

```text
Total Karyawan      128
Karyawan Aktif      119
Kehadiran Hari Ini  114 / 128
Pengajuan Cuti      7
```

Periode dashboard:
**September 2026**

Status data:
**Mock Data**

---

## 13.2 Data Karyawan

Komponen utama:

- Sidebar
- Header
- Page title
- Search
- Department filter
- Status filter
- Tambah Karyawan
- Data table
- Action buttons
- Pagination
- Delete confirmation modal

Kolom tabel:

```text
ID Karyawan
Nama
Email
Departemen
Jabatan
Tanggal Masuk
Status
Aksi
```

---

## 13.3 Form Karyawan

Form dibagi menjadi tiga section:

### Informasi Personal

- ID Karyawan
- Nama Lengkap
- Email Perusahaan
- Nomor Telepon
- Jenis Kelamin
- Tanggal Lahir
- Alamat Lengkap

### Informasi Pekerjaan & Kontrak

- Departemen
- Jabatan
- Tanggal Masuk
- Status Karyawan
- Atasan / Direct Supervisor

### Kontak Darurat

- Nama Kontak Darurat
- Hubungan / Relasi
- Nomor Telepon Darurat

Action:

```text
[Batal] [Simpan Draft] [Simpan Karyawan]
```

---

## 13.4 Laporan Kehadiran

Periode contoh:

**01 September 2026 – 30 September 2026**

Komponen:

- Filter periode
- Filter departemen
- Filter karyawan
- Quick filter
- Summary cards
- Attendance chart
- Attendance table
- Pagination
- Print Report
- Export CSV/Excel

Summary:

```text
Total Kehadiran
Tepat Waktu
Terlambat
Izin / Cuti
Tidak Hadir
```

---

# 14. Wireframe dan High-Fidelity Design

## 14.1 Stitch

Hasil eksplorasi dan penyusunan UI dibuat menggunakan Google Stitch.

**Link Stitch:**

> (https://stitch.withgoogle.com/projects/2296425198184572658)

**Screenshot hasil Stitch:**

- Dashboard
- Data Karyawan
- Form Karyawan
- Laporan Kehadiran

---

## 14.2 Figma

Figma digunakan sebagai dokumentasi design system dan high-fidelity design.

**Link publik Figma:**

> (https://www.figma.com/buzz/XuZsOLCSyPFtl2BOGNz21f/HRMS?node-id=0-1&t=NtLcz8C1XUMl9Adx-1)

### Struktur file Figma ringan

```text
HRMS Enterprise — PT LVD Induction Indonesia
│
├── 00 Cover
│
├── 01 Design System
│   ├── Colors
│   ├── Typography
│   ├── Spacing
│   ├── Radius
│   └── Icons
│
├── 02 Components
│   ├── Buttons
│   ├── Inputs
│   ├── Cards
│   ├── Badges
│   ├── Tables
│   ├── Navigation
│   ├── Modal
│   └── Feedback
│
├── 03 Dashboard
│
├── 04 Data Karyawan
│
├── 05 Form Karyawan
│
├── 06 Laporan Kehadiran
│
└── 07 Prototype
```

> Figma digunakan secara ringan. Komponen yang berulang dibuat sebagai reusable components, sedangkan screen utama digunakan untuk mendokumentasikan hasil high-fidelity dari rancangan Stitch.

---

# 15. Prototype Interaction

Prototype utama:

```text
Login
  ↓
Dashboard
  ↓
Data Karyawan
  ↓
Tambah Karyawan
  ↓
Form Karyawan
  ↓
Validasi
  ↓
Simpan
  ↓
Data Karyawan
```

Delete flow:

```text
Data Karyawan
  ↓
Hapus
  ↓
Modal Konfirmasi
  ↓
Hapus
  ↓
Toast "Data berhasil dihapus"
```

Navigation flow:

```text
Dashboard
├── Data Karyawan
├── Departemen
├── Jabatan
├── Kehadiran
├── Pengajuan Cuti
└── Laporan Kehadiran
```

---

# 16. Responsiveness

Desain dibuat untuk tiga ukuran utama:

| Device | Lebar |
|---|---:|
| Desktop | 1440 px |
| Tablet | 768 px |
| Mobile | 375 px |

Penyesuaian responsive:

- Sidebar menjadi collapsible pada ukuran kecil.
- KPI cards berubah dari multi-column menjadi stacked layout.
- Form dua kolom menjadi satu kolom.
- Tabel dapat di-scroll secara horizontal pada layar kecil.
- Tombol dan input tetap memiliki area interaksi yang nyaman.
- Header tetap mempertahankan hierarki informasi.

---

# 17. Rencana Implementasi Milestone Berikutnya

## Milestone 2 — Slicing & Layouting

Rancangan Figma/Stitch akan diterjemahkan menjadi:

```text
HTML5
CSS3
```

Struktur layout:

```text
index.html
pages/
├── dashboard.html
├── data-karyawan.html
├── form-karyawan.html
└── laporan-kehadiran.html
```

CSS akan menggunakan:

- Flexbox
- CSS Grid
- Responsive Media Query
- CSS Custom Properties
- Reusable utility/class pattern

## Milestone 3 — Interaktivitas

JavaScript digunakan untuk:

- Sidebar toggle
- Search
- Filter
- CRUD mock data
- Form validation
- Modal confirmation
- Toast notification
- Pagination
- Chart.js
- Print report
- Client-side export

---

# 18. Kesimpulan

Perancangan HRMS Enterprise untuk PT LVD Induction Indonesia menghasilkan konsep Admin Panel yang berfokus pada pengelolaan data karyawan, informasi organisasi, kehadiran, pengajuan cuti, dan laporan.

Perancangan meliputi arsitektur informasi, user flow, ERD sederhana, design system, wireframe, high-fidelity UI, dan prototype interaction.

Rancangan ini menjadi dasar implementasi client-side menggunakan HTML5, CSS3, dan JavaScript pada Milestone 2 dan Milestone 3.

---

# 19. Referensi

1. Google Material Design 3. *Material Design 3 Documentation*.
2. Figma Learn. *Introduction to Design Systems*.
3. Figma Learn. *Guide to Components in Figma*.
4. Figma Learn. *Guide to Variables in Figma*.
5. Mermaid. *Entity Relationship Diagram Syntax*.
6. SHRM. *Modernizing Your HRIS: 11 Foundational Functional Capabilities*.
