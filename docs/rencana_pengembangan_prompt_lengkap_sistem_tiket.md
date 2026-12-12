# Rencana Pengembangan & Master Prompt: Sistem Pendaftaran & Tiket QR Fashion Show

Dokumen ini berisi cetak biru (*blueprint*) lengkap untuk membangun aplikasi web pendaftaran acara, pengiriman tiket QR otomatis ke email, dan panel *check-in* panitia dari nol (*greenfield*), yang di-hosting 100% gratis di **Cloudflare Pages** dengan database **Cloudflare D1 (SQLite)**, pengirim email **Resend**, dan routing **React Router**.

---

## Bagian 1: Ringkasan Arsitektur Sistem

### 1. Stack Teknologi
- **Frontend:** React 19, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), dan React Router v8 (`react-router`).
- **Backend Serverless:** Cloudflare Pages Functions (`functions/api/EmailRouter.jsx`) berbasis runtime Cloudflare Workers (`nodejs_compat`).
- **Database:** Cloudflare D1 (SQLite serverless) melalui binding `env.DB`.
- **Pengiriman Email:** Resend SDK (`resend`) + server-side rendering komponen tiket React (`react-dom/server` `renderToStaticMarkup`).
- **Pembuat Kode QR:** Layanan API publik `api.qrserver.com` (dikonversi menjadi Base64 di sisi server).

### 2. Alur Kerja Sistem
1. **Halaman Publik (`/`):** Pengunjung melihat detail acara, rundown, sponsor, dan sisa kuota kursi secara *real-time* (`GET /api/EmailRouter?action=cekKuota`), lalu mendaftarkan 1 pemesan + maksimal 2 undangan (`POST /api/EmailRouter` dengan `action: 'registrasi'`).
2. **Penyimpanan & Antrean Email:** Backend menyimpan seluruh data grup secara atomik ke SQLite D1, lalu mengeksekusi `kirimAntrian_(env)` di latar belakang menggunakan `context.waitUntil()` agar respons ke browser tetap instan.
3. **Pengiriman Tiket:** Backend mengunduh gambar QR PNG, mengonversinya ke Base64, me-render desain komponen `TiketEmail.jsx` menjadi HTML statis, lalu mengirimkannya melalui Resend lengkap dengan gambar QR *inline* (`cid:qr`) dan lampiran file PNG (`tiket-{idKursi}.png`).
4. **Panel Admin (`/admin`):** Panitia masuk menggunakan kredensial yang diverifikasi dengan `SHA-256(salt + ':' + sandi)` dan token sesi bertanda tangan `HMAC-SHA256`. Panitia dapat memantau statistik, mencari/memfilter peserta, mengubah kategori (`Umum`/`VIP`), mengirim ulang email tiket, serta memindai QR melalui kamera HP atau input manual.

---

## Bagian 2: Struktur Direktori Proyek (`fe-test/`)

```text
fe-test/
├── .gitignore                          # Abaikan node_modules, dist, .env, .dev.vars, .wrangler
├── .env.example                        # Contoh variabel frontend (VITE_API_URL=/api/EmailRouter)
├── .dev.vars.example                   # Contoh secret lokal Wrangler (RESEND_API_KEY, SENDER_EMAIL, SESSION_SECRET)
├── eslint.config.js                    # Konfigurasi ESLint flat config (React Hooks & React Refresh)
├── index.html                          # Entry HTML utama (lang="id", Google Fonts Bodoni Moda & DM Sans)
├── package.json                        # Manifest dependency proyek
├── README.md                           # Dokumentasi setup lokal, migrasi D1, pembuatan admin, & deploy
├── schema.sql                          # Skema DDL SQLite (tabel tamu, admin, counters, rate_limits)
├── vite.config.js                      # Konfigurasi Vite + @vitejs/plugin-react + @tailwindcss/vite
├── wrangler.toml                       # Konfigurasi Cloudflare Pages, nodejs_compat, & binding D1 (DB)
├── functions/
│   └── api/
│       └── EmailRouter.jsx                     # Endpoint serverless GET/POST (/api/EmailRouter), auth, antrean & Resend
├── public/
│   ├── _redirects                      # Aturan fallback SPA Cloudflare Pages (/* /index.html 200)
│   └── favicon.svg                     # Ikon SVG sederhana bertema tiket / fashion show
├── scripts/
│   └── buat-admin.mjs                  # Script CLI Node.js untuk generate query INSERT akun admin D1
└── src/
    ├── main.jsx                        # Mount React StrictMode ke #root & import index.css
    ├── App.jsx                         # Konfigurasi React Router (/, /admin, fallback *)
    ├── index.css                       # @import "tailwindcss", CSS custom properties warna/font, & animasi
    ├── api/
    │   └── client.js                   # Wrapper fetch ke /api/EmailRouter (cekKuota, registrasi, login, admin CRUD)
    ├── config/
    │   └── event.js                    # Data konfigurasi acara untuk tampilan frontend (nama, venue, rundown, sponsor)
    ├── emails/
    │   └── TiketEmail.jsx              # Desain komponen tiket HTML email (inline CSS & struktur tabel)
    ├── lib/
    │   ├── pesanError.js               # Mapping kode error API ke pesan bahasa Indonesia yang ramah pengguna
    │   └── validasi.js                 # Validasi input formulir pendaftaran (nama, format email, duplikasi)
    ├── pages/
    │   ├── Landing.jsx                 # Halaman publik utama (Hero, InfoAcara, Rundown, Sponsor, FormDaftar)
    │   └── Admin.jsx                   # Halaman panel panitia (LoginAdmin, Statistik, TabelTiket, Scanner)
    └── components/
        ├── landing/
        │   ├── Hero.jsx                # Top bar, judul editorial besar, CTA, KuotaIndikator, & slot foto hero
        │   ├── InfoAcara.jsx           # Tabel detail tanggal, jam, venue, alamat, & kontak panitia
        │   ├── Rundown.jsx             # Daftar susunan jam dan mata acara
        │   ├── Sponsor.jsx             # Grid logo sponsor 2x2 / 4x1 dengan efek grayscale
        │   ├── FormDaftar.jsx          # Form pendaftaran 1–3 tiket, honeypot, & konfirmasi sukses + info cek Spam
        │   └── KuotaIndikator.jsx      # Indikator sisa kursi real-time (merah jika sisa < 10)
        └── admin/
            ├── LoginAdmin.jsx          # Halaman login panitia split-screen + tombol Lihat/Tutup sandi
            ├── Statistik.jsx           # Kartu ringkasan angka TOTAL, HADIR, BELUM, dan VIP
            ├── TabelTiket.jsx          # Daftar tamu responsif (kartu mobile & tabel desktop), filter, search, pagination
            ├── Scanner.jsx             # Modal kamera pemindai QR (BarcodeDetector) + input token manual
            └── HasilScan.jsx           # Layar umpan balik check-in (Berhasil, Sudah Hadir, Tidak Valid, Error)
```

---

## Bagian 3: Master Prompt untuk AI Code Generator

Salin seluruh teks di dalam blok kode di bawah ini dan tempelkan ke AI pilihan Anda (Claude, ChatGPT, Cursor, atau Windsurf) untuk menghasilkan seluruh kode proyek dari awal.

````text
Saya ingin membangun proyek web full-stack baru dari nol untuk pendaftaran acara Fashion Show, pengiriman tiket QR otomatis ke email, dan panel check-in panitia. Aplikasi ini akan di-hosting 100% gratis di Cloudflare Pages dengan database Cloudflare D1 (SQLite), pengiriman email via Resend, dan routing menggunakan React Router.

### 1. KONFIGURASI AWAL (`package.json` SUDAH TERSEDIA)
Gunakan `package.json` berikut sebagai satu-satunya daftar dependency (jangan tambahkan library eksternal lain di luar daftar ini):

{
  "name": "fe-test",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "eslint .",
    "preview": "vite preview"
  },
  "dependencies": {
    "@tailwindcss/vite": "^4.3.5",
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "react-router": "^8.5.4",
    "resend": "^6.44.0",
    "tailwindcss": "^4.3.5"
  },
  "devDependencies": {
    "@eslint/js": "^10.0.1",
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    "@vitejs/plugin-react": "^6.3.0",
    "eslint": "^10.15.0",
    "eslint-plugin-react-hooks": "^7.1.1",
    "eslint-plugin-react-refresh": "^0.5.8",
    "globals": "^17.14.0",
    "vite": "^8.4.0",
    "wrangler": "^4.173.1"
  }
}

Aturan kompatibilitas package:
- Gunakan plugin `tailwindcss()` dari `@tailwindcss/vite` di `vite.config.js` dan `@import "tailwindcss";` di `src/index.css` (jangan buat `postcss.config.js`).
- Import komponen routing dari `"react-router"` (`BrowserRouter`, `Routes`, `Route`, `Navigate`, `Link`).

---

### 2. ARSITEKTUR SISTEM & STRUKTUR FOLDER LENGKAP (DARI NOL)

#### A. Arsitektur & Alur Data
1. **Frontend SPA (React 19 + Vite + React Router):**
   - Dibangun ke folder `dist/` sebagai aset statis di Cloudflare Pages.
   - Rute `/` menampilkan halaman publik (`Landing.jsx`), rute `/admin` menampilkan panel panitia (`Admin.jsx`), dan rute nyasar (`*`) diarahkan kembali ke `/`.
   - Seluruh komunikasi data memanggil endpoint internal `/api/EmailRouter` melalui `src/api/client.js` (GET untuk `cekKuota`, POST JSON untuk `registrasi`, `login`, `getData`, `verifikasi`, `updateKategori`, dan `kirimUlang`).
2. **Backend Serverless (Cloudflare Pages Functions — `functions/api/EmailRouter.jsx`):**
   - Berjalan di edge runtime Cloudflare Workers dengan flag `nodejs_compat`.
   - Menerima request `/api/EmailRouter`, memvalidasi input & token sesi admin (`HMAC-SHA256` via Web Crypto API), serta mengelola rate limit dan transaksi database.
   - Menggunakan `context.waitUntil()` agar proses pengambilan gambar QR dan pengiriman email via Resend berjalan di latar belakang tanpa memperlambat respons submit formulir peserta.
3. **Database (Cloudflare D1 — SQLite Serverless):**
   - Terhubung ke backend melalui binding `env.DB`.
   - Menyimpan 4 tabel utama: `tamu` (data peserta & status hadir/email), `admin` (kredensial panitia ter-hash SHA-256 + salt), `counters` (penomoran atomik `NO_TIKET` dan `NO_GRUP`), dan `rate_limits` (anti-spam pendaftaran 60 detik & penguncian login 5x gagal).
4. **Layanan Email & QR Eksternal:**
   - Backend mengambil gambar QR PNG dari `https://api.qrserver.com/v1/create-qr-code/` dalam format Base64.
   - Komponen `src/emails/TiketEmail.jsx` di-render menjadi HTML statis di server menggunakan `renderToStaticMarkup` (`react-dom/server`), lalu dikirim melalui SDK `resend` dengan gambar QR inline (`cid:qr`) sekaligus lampiran file PNG (`tiket-{idKursi}.png`).

#### B. Struktur Direktori Lengkap (`fe-test/`)
Bangun seluruh file berikut dari awal sesuai struktur pohon ini:

fe-test/
├── .gitignore                          # Abaikan node_modules, dist, .env, .dev.vars, .wrangler
├── .env.example                        # Contoh variabel frontend (VITE_API_URL=/api/EmailRouter)
├── .dev.vars.example                   # Contoh secret lokal Wrangler (RESEND_API_KEY, SENDER_EMAIL, SESSION_SECRET)
├── eslint.config.js                    # Konfigurasi ESLint flat config (React Hooks & React Refresh)
├── index.html                          # Entry HTML utama (lang="id", Google Fonts Bodoni Moda & DM Sans)
├── package.json                        # Manifest dependency proyek
├── README.md                           # Dokumentasi setup lokal, migrasi D1, pembuatan admin, & deploy
├── schema.sql                          # Skema DDL SQLite (tabel tamu, admin, counters, rate_limits)
├── vite.config.js                      # Konfigurasi Vite + @vitejs/plugin-react + @tailwindcss/vite
├── wrangler.toml                       # Konfigurasi Cloudflare Pages, nodejs_compat, & binding D1 (DB)
├── functions/
│   └── api/
│       └── EmailRouter.jsx                     # Endpoint serverless GET/POST (/api/EmailRouter), auth, antrean & Resend
├── public/
│   ├── _redirects                      # Aturan fallback SPA Cloudflare Pages (/* /index.html 200)
│   └── favicon.svg                     # Ikon SVG sederhana bertema tiket / fashion show
├── scripts/
│   └── buat-admin.mjs                  # Script CLI Node.js untuk generate query INSERT akun admin D1
└── src/
    ├── main.jsx                        # Mount React StrictMode ke #root & import index.css
    ├── App.jsx                         # Konfigurasi React Router (/, /admin, fallback *)
    ├── index.css                       # @import "tailwindcss", CSS custom properties warna/font, & animasi
    ├── api/
    │   └── client.js                   # Wrapper fetch ke /api/EmailRouter (cekKuota, registrasi, login, admin CRUD)
    ├── config/
    │   └── event.js                    # Data konfigurasi acara untuk tampilan frontend (nama, venue, rundown, sponsor)
    ├── emails/
    │   └── TiketEmail.jsx              # Desain komponen tiket HTML email (inline CSS & struktur tabel)
    ├── lib/
    │   ├── pesanError.js               # Mapping kode error API ke pesan bahasa Indonesia yang ramah pengguna
    │   └── validasi.js                 # Validasi input formulir pendaftaran (nama, format email, duplikasi)
    ├── pages/
    │   ├── Landing.jsx                 # Halaman publik utama (Hero, InfoAcara, Rundown, Sponsor, FormDaftar)
    │   └── Admin.jsx                   # Halaman panel panitia (LoginAdmin, Statistik, TabelTiket, Scanner)
    └── components/
        ├── landing/
        │   ├── Hero.jsx                # Top bar, judul editorial besar, CTA, KuotaIndikator, & slot foto hero
        │   ├── InfoAcara.jsx           # Tabel detail tanggal, jam, venue, alamat, & kontak panitia
        │   ├── Rundown.jsx             # Daftar susunan jam dan mata acara
        │   ├── Sponsor.jsx             # Grid logo sponsor 2x2 / 4x1 dengan efek grayscale
        │   ├── FormDaftar.jsx          # Form pendaftaran 1–3 tiket, honeypot, & konfirmasi sukses + info cek Spam
        │   └── KuotaIndikator.jsx      # Indikator sisa kursi real-time (merah jika sisa < 10)
        └── admin/
            ├── LoginAdmin.jsx          # Halaman login panitia split-screen + tombol Lihat/Tutup sandi
            ├── Statistik.jsx           # Kartu ringkasan angka TOTAL, HADIR, BELUM, dan VIP
            ├── TabelTiket.jsx          # Daftar tamu responsif (kartu mobile & tabel desktop), filter, search, pagination
            ├── Scanner.jsx             # Modal kamera pemindai QR (BarcodeDetector) + input token manual
            └── HasilScan.jsx           # Layar umpan balik check-in (Berhasil, Sudah Hadir, Tidak Valid, Error)

---

### 3. SPESIFIKASI DESAIN UI & VISUAL
1. **Estetika Editorial High-Fashion:**
   - Sudut tajam tanpa border-radius (`rounded-none`), garis pembatas tipis `1px solid`, dan kontras tinggi.
   - Tipografi: `"Bodoni Moda", Georgia, serif` (`.font-editorial`) untuk judul besar dan angka statistik; `"DM Sans", Arial, sans-serif` untuk teks isi dan input form.
   - Palet warna: Warm Ivory `#F4F1EA` (latar utama), Obsidian Black `#111111` (latar gelap & teks utama), Crimson Red `#C8402F` (tombol CTA utama & aksen), Muted Light `#4F4A41`, Sand Border `#C9C3B5`, Sponsor Border `#B9B3A5`, Muted Dark `#CFC9BC`, Dark Border `#3A3730`, Input Border Dark `#6A665C`.
2. **Halaman Publik (`/` — `Landing.jsx`):**
   - **Hero:** Top bar (nama acara, tanggal & kota, link `#daftar`), judul besar responsif `clamp(42px, 11vw, 128px)`, deskripsi acara, tombol `"Daftar tiket"`, indikator sisa kuota (`KuotaIndikator`), dan kotak foto hero (fallback teks `[ASET FOTO]`).
   - **Informasi Acara & Rundown:** Tata letak 2 kolom di bawah garis pembatas `#111`.
   - **Sponsor:** Grid 2 kolom (mobile) / 4 kolom (desktop) bertajuk `DIDUKUNG OLEH`.
   - **Form Pendaftaran (`FormDaftar.jsx`):** Bagian gelap `#111111`. Mendukung pemesanan **1 sampai 3 tiket** per grup (1 `Pemesan` wajib + pilihan tombol `1`, `2`, `3` untuk menambah hingga 2 `Undangan`). Sertakan field honeypot tersembunyi `website`, validasi email unik per peserta, tampilan `"Pendaftaran ditutup"` jika kuota 0, serta tampilan konfirmasi sukses yang menampilkan daftar email terdaftar dan petunjuk mengecek folder Spam/Promosi.
3. **Panel Admin (`/admin` — `Admin.jsx`):**
   - **Login (`LoginAdmin.jsx`):** Layout split-screen (panel kiri hitam `#111111` dengan tautan `Beranda` memakai `<Link to="/">`, panel kanan `#F4F1EA` dengan form username, password + tombol Lihat/Tutup). Simpan sesi di `sessionStorage`.
   - **Dashboard Panitia:** Header dengan tombol `Scan QR` (`#C8402F`), `Muat ulang`, dan `Keluar`; 4 kartu `Statistik` (`TOTAL`, `HADIR`, `BELUM`, `VIP`); `TabelTiket` responsif dengan pencarian nama/email/ID, filter kategori (`Semua`/`Umum`/`VIP`) & status hadir (`Semua`/`Belum`/`Hadir`), ubah kategori inline, tombol `Check-in` manual, tombol `Kirim ulang` email, serta pagination (`10`/`20`/`50` per halaman).
   - **Scanner QR (`Scanner.jsx` & `HasilScan.jsx`):** Modal layar penuh `#111111` menggunakan kamera belakang (`navigator.mediaDevices.getUserMedia` + `BarcodeDetector` format `qr_code`) sekaligus input teks manual token QR. Menampilkan layar hasil hijau `#1B5E20` (`Berhasil check-in`), kuning kecokelatan `#8D6E00` (`Sudah hadir` + waktu check-in pertama), atau merah `#B3261E` (`QR tidak valid` / gagal koneksi).

---

### 4. SPESIFIKASI DESAIN TIKET EMAIL (`src/emails/TiketEmail.jsx`)
Buat komponen React email berbasis tabel HTML dan inline CSS dengan desain persis berikut:
- Latar luar `#E9E5DC` (`padding: 24px 12px`), kontainer tabel `max-width: 600px` rata tengah.
- Jika `mode === 'TEST'`, tampilkan baris banner kuning `#FFF0C2` teks `#6B4B00`: `EMAIL PENGUJIAN — BUKAN TIKET BERLAKU. Tujuan uji: {emailTest}`.
- Teks sapaan: `Halo {nama}, pendaftaran Anda tercatat. Ini tiket masuk Anda.`
- **Kartu Utama (`#111111`, `padding: 32px`):** Baris atas label `TIKET MASUK` di kiri dan `{idKursi}` (`Courier New`) di kanan; judul acara Georgia `42px` warna `#F4F1EA`; garis aksen merah `#C8402F` ukuran `48px x 3px`; tabel detail berborder `#3A3730` untuk `TANGGAL`, `JAM`, `VENUE`, dan `ALAMAT`.
- **Potongan Kupon Bawah (`#F4F1EA`, `border-top: 2px dashed #8A8578`, `padding: 28px 24px`, rata tengah):** Gambar `<img src="cid:qr" width="176" height="176" alt="QR tiket" style="display:block;margin:0 auto 16px auto;border:1px solid #111111;background:#ffffff" />`, label `PEMEGANG TIKET`, nama pemegang tiket Georgia `26px` warna `#111111`, keterangan `{peran} · 1 orang`, dan instruksi penggunaan QR di pintu masuk.
- **Footer Email:** Keterangan `QR tidak tampil? Buka lampiran PNG di email ini dan simpan ke galeri HP. Jangan bagikan tiket ke orang lain.` diikuti kontak panitia.

---

### 5. SPESIFIKASI BACKEND D1 SQLITE & RESEND (`functions/api/EmailRouter.jsx` & `schema.sql`)
1. **Database SQLite (`schema.sql`):**
   - Tabel `tamu`: `id` (PK autoincrement), `id_kursi` (UNIQUE, `FS-2026-001`), `group_id` (`GRP-2026-001`), `peran` (`Pemesan`/`Undangan`), `nama`, `email`, `kategori` (default `Umum`), `status_hadir` (default `Belum`), `waktu_hadir` (default `''`), `qr_token` (UNIQUE, `'Q'` + 9 karakter hex kapital), `status_email` (default `Antri`), `created_at` (`Asia/Jakarta`, format `yyyy-MM-dd HH:mm:ss`).
   - Tabel `admin`: `username` (PK), `hash_sandi`, `salt`, `aktif` (default `Ya`), `dibuat`.
   - Tabel `counters`: `k` (PK), `v` (seed `NO_TIKET = 0`, `NO_GRUP = 0`).
   - Tabel `rate_limits`: `k` (PK), `count`, `expires_at`.
2. **Keamanan & Aturan Bisnis (`functions/api/EmailRouter.jsx`):**
   - `KUOTA_TOTAL = 400`, `MAKS_UNDANGAN = 3`, `PREFIX_ID = 'FS-2026'`, `BATCH_EMAIL = 10`, `SESI_JAM = 12`.
   - Autentikasi admin menggunakan Web Crypto API: `SHA-256(salt + ':' + sandi)` Base64, rate limit 5x salah login (kunci 10 menit), dan token sesi bertanda tangan `HMAC-SHA256` (`env.SESSION_SECRET`).
   - Endpoint `GET /api/EmailRouter?action=cekKuota` dan `POST /api/EmailRouter` dengan action: `registrasi`, `login`, `getData`, `verifikasi`, `updateKategori`, dan `kirimUlang`.
   - **Pengaman Mode Email:** Sediakan konstanta `MODE_EMAIL` (`'TEST'` / `'PRODUKSI'`), `EMAIL_TEST`, dan `DATA_ACARA_FINAL` (`false` secara default). Tolak mode `PRODUKSI` jika `DATA_ACARA_FINAL !== true` atau masih mengandung placeholder (`'nama fashion show anda'`, `'nama gedung / ballroom'`, `'contoh no.'`, `'domainanda.com'`). Dalam mode `TEST`, hanya proses email yang tujuannya sama dengan `EMAIL_TEST` dan set status ke `Terkirim_TEST`.
   - **Pengiriman Resend:** Ambil PNG QR dari `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=10&data=...`, konversi ke Base64, render `<TiketEmail />` dengan `renderToStaticMarkup` dari `react-dom/server`, kirim via `resend.emails.send()` dengan 2 attachment QR Base64 (satu memakai `contentId: 'qr'` untuk tampilan inline, satu lagi sebagai lampiran file `tiket-{idKursi}.png`), serta jeda `600ms` antar pengiriman dalam batch.

---

### 6. OUTPUT YANG DIMINTA
1. Berikan kode lengkap dan siap pakai untuk **seluruh file** yang tercantum pada pohon direktori di atas (jangan gunakan komentar pemotong seperti `// ... kode lainnya`).
2. Berikan panduan langkah demi langkah lengkap mulai dari inisialisasi folder, menjalankan pengujian lokal dengan Wrangler (`--local` D1 & `.dev.vars`), hingga deploy produksi ke Cloudflare Pages (`--remote` D1 & dashboard Environment Variables).
````

---

## Bagian 4: Checklist Deployment & Pengiriman Email Anti-Spam

Setelah AI menghasilkan seluruh kode di atas, pastikan 4 hal berikut terpenuhi sebelum membuka pendaftaran ke publik:

1. **Verifikasi Domain di Resend:** Daftarkan domain/subdomain acara (misal `tiket.namaacara.com`) di Resend dan pasang record **SPF** serta **DKIM** pada DNS Cloudflare agar email tiket langsung masuk ke **Inbox utama Gmail** dan tidak masuk ke Spam.
2. **Migrasi Database D1:** Jalankan `npx wrangler d1 create tiket_db`, tempel `database_id` ke `wrangler.toml`, lalu terapkan `schema.sql` ke database lokal (`--local`) maupun produksi (`--remote`).
3. **Pembuatan Akun Admin:** Jalankan `node scripts/buat-admin.mjs <username> <sandi>` untuk mendapatkan query `INSERT`, lalu eksekusi di D1.
4. **Pengisian Secret Cloudflare Pages:** Tambahkan `RESEND_API_KEY`, `SENDER_EMAIL`, dan `SESSION_SECRET` pada pengaturan **Variables and Secrets** di proyek Cloudflare Pages, serta pastikan binding D1 `DB` terhubung.