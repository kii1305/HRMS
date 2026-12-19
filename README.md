# Nama Project

Struktur project ini dibuat untuk kebutuhan tugas PW2.

## Struktur Folder
- `docs/` untuk dokumentasi
- `assets/` untuk CSS, JS, dan gambar
- `pages/` untuk halaman aplikasi
- `index.html` sebagai halaman utama

## Persiapan GitHub

Commit `package.json` dan `package-lock.json`, seluruh source (`src/`, `server/`, `pages/`, `assets/`, `public/`), serta dokumentasi. Jangan commit `node_modules/`, `dist/`, file `.env`, atau database lokal di `server/data/`; semuanya sudah dicakup oleh `.gitignore`.

Data contoh di source sudah diganti dengan identitas dan kontak sintetis. Jangan unggah file database SQLite lokal atau masukkan data karyawan sungguhan ke repository publik.

## Supabase PostgreSQL

Salin `.env.example` menjadi `.env`, lalu isi `DATABASE_URL` dengan connection string Supabase dan ganti `SESSION_SECRET` dengan secret acak minimal 32 bytes. Untuk development lokal gunakan **Session pooler** (port `5432`). Jangan commit `.env` atau kirim `DATABASE_URL` ke frontend.

Jalankan dari folder `HRMS`:

```powershell
npm install
npm run db:migrate
npm run db:seed-demo
npm run dev
```

`db:seed-demo` opsional dan hanya mengisi data sintetis. Lewati jika ingin database kosong. Untuk membuat admin, atur `HRMS_ADMIN_EMAIL` dan `HRMS_ADMIN_PASSWORD`, lalu jalankan `npm run db:create-admin`. Password disimpan sebagai bcrypt hash.

## Deploy ke Vercel

Atur folder `HRMS` sebagai **Root Directory**. `vercel.json` membangun frontend Vite dan memakai Express serverless function `api/[...path].js` untuk route `/api/*`.

Di **Vercel → Project → Settings → Environment Variables**, tambahkan:

- `DATABASE_URL`: URL **Transaction pooler** dari Supabase Connect, port `6543`. Jangan gunakan URL direct/session yang dipakai untuk lokal.
- `SESSION_SECRET`: secret unik minimal 32 random bytes. Buat lokal dengan `node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"` lalu masukkan langsung ke Vercel. Jangan kirim melalui chat atau commit.

Setelah itu redeploy. Sertifikat root Supabase publik disertakan untuk validasi TLS; `.env` lokal dan path sertifikat lokal tidak ikut deployment.

Semua endpoint data memerlukan login; endpoint penulisan juga membatasi akses ke role `admin`/`hr`. Endpoint health hanya menampilkan jumlah record. Jangan gunakan data karyawan sungguhan sebelum kontrol akses ditinjau untuk produksi.
