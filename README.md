# 🚀 Komukuna Connect CRM - Setup & Deployment Guide

Dokumentasi lengkap ini akan memandu Anda mulai dari persiapan awal, pengaturan Supabase (Database & Auth), hingga menjalankan aplikasi secara lokal dan mendeploy ke production.

---

## 📋 1. Persiapan Awal (Prerequisites)

Pastikan sistem Anda sudah menginstal perangkat lunak berikut:
- **Node.js** (versi 18.x atau terbaru)
- **npm** (biasanya terinstal bersama Node.js)
- Akun **Supabase** (daftar gratis di [supabase.com](https://supabase.com/))
- Akun **Vercel** (opsional, untuk deployment)

---

## 🗄️ 2. Pengaturan Supabase

Aplikasi ini sangat bergantung pada Supabase untuk Database (PostgreSQL), Authentication, dan Row Level Security (RLS).

### A. Buat Project Baru
1. Login ke [Supabase Dashboard](https://supabase.com/dashboard).
2. Klik **New Project**, beri nama (misal: `komukuna-crm`), dan buat *database password* yang kuat.
3. Tunggu beberapa menit hingga database selesai disiapkan.

### B. Jalankan Migrasi Database
Setelah project siap, Anda perlu menjalankan skrip SQL untuk membuat tabel, relasi, dan *seed data*.

1. Buka menu **SQL Editor** di Supabase (ikon terminal di *sidebar* kiri).
2. Klik **New Query**.
3. *Copy* seluruh isi file `supabase/migrations/001_initial_schema.sql` lalu *Paste* ke SQL Editor.
4. Klik **Run** (atau tekan `Cmd/Ctrl + Enter`).
5. Ulangi langkah 3 & 4 untuk file `supabase/migrations/002_rls_policies.sql`.
6. Ulangi langkah 3 & 4 untuk file `supabase/seed.sql` (ini akan membuat data default cabang dan *tags*).

### C. Buat User Super Admin Pertama
Karena aplikasi ini internal, pendaftaran (Sign Up) tidak dibuka untuk umum. Anda harus membuat admin pertama secara manual.

1. Buka menu **Authentication** > **Users** di Supabase.
2. Klik **Add User** > **Create New User**.
3. Masukkan Email (misal: `admin@komukuna.com`) dan Password, lalu matikan opsi *Auto Confirm User* jika tidak pakai SMTP, atau pastikan user terkonfirmasi (centang *Auto Confirm*).
4. Setelah user dibuat, **Salin User UID** yang baru saja di-generate.
5. Buka kembali **SQL Editor**, dan jalankan *query* berikut untuk memasukkan user tersebut ke tabel public (ganti `[USER_UID]` dengan UID yang Anda salin):

```sql
INSERT INTO public.users (id, email, full_name, role, branch_id) 
VALUES (
  '[USER_UID]', 
  'admin@komukuna.com', 
  'Super Admin', 
  'super_admin', 
  'b1000000-0000-0000-0000-000000000001'
);
```
*(Branch ID berakhiran 1 adalah cabang Sumobito)*

### D. Dapatkan API Keys
1. Buka menu **Project Settings** (ikon gir di bawah) > **API**.
2. Salin **Project URL** dan **Project API Key (anon/public)**. Anda akan membutuhkannya di langkah selanjutnya.

---

## 💻 3. Pengaturan Lokal (Local Development)

### A. Install Dependencies
Buka terminal/command prompt, arahkan ke folder project `komukuna-crm`, lalu jalankan:

```bash
npm install
```

### B. Konfigurasi Environment Variables
1. Salin (copy) file `.env.local.example` dan ubah namanya menjadi `.env.local`.
   *(Jika file tidak ada, cukup buat file baru bernama `.env.local`)*
2. Buka file `.env.local` dan masukkan kunci API Supabase yang Anda dapatkan di Langkah 2.D:

```env
NEXT_PUBLIC_SUPABASE_URL=https://[PROJECT-ID].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=[YOUR-ANON-KEY]
```

*(Penting: Jangan gunakan `service_role` key di sini karena file ini diekspos ke publik).*

### C. Jalankan Development Server
Setelah semua siap, jalankan perintah:

```bash
npm run dev
```

Buka browser dan akses **`http://localhost:3000`**. Anda akan diarahkan ke halaman login. Gunakan email dan password Super Admin yang telah Anda buat di Langkah 2.C.

---

## 🛠️ 4. Penggunaan Dasar Aplikasi

1. **Dashboard (`/dashboard`)**
   Menampilkan ringkasan data, konversi bulanan, klasemen (leaderboard) admin, dan pengingat pintar (Smart Reminders).

2. **Manajemen Kontak (`/dashboard/contacts`)**
   - Import file `CSV` atau `VCF` (vCard).
   - Pastikan format file VCF menggunakan standar ekspor dari Google Contacts.
   - Nomor WhatsApp otomatis dinormalisasi menjadi kode format `628xxx`.

3. **Campaign & Follow Up (`/dashboard/campaigns`)**
   - Buat campaign baru, lalu jalankan **Generate Batch**.
   - Admin dapat memilih 10 hingga 100 kontak untuk di-follow up per sesi.
   - Klik **Buka WA** dan status kontak otomatis berubah menjadi *Processing*.
   - Saat status menjadi *Completed*, admin harus memilih respon (*Tertarik*, *Belum Respon*, *Menolak Promo*, dll). Hasil ini akan terekam ke konversi.

4. **Settings (Khusus Super Admin) (`/dashboard/settings`)**
   - Tambahkan Admin baru (buat user di Supabase Auth dulu, lalu tambahkan ke tabel `users` via SQL jika belum dibuatkan trigger).
   - Kelola **Tags** per cabang.
   - Kelola **Blacklist** untuk kontak yang tidak ingin di-follow up lagi.

---

## 🚀 5. Deployment (Production)

Cara termudah untuk mendeploy aplikasi Next.js ini adalah menggunakan **Vercel**.

1. Buat repository di GitHub/GitLab/Bitbucket dan *push* kode ini ke sana.
2. Login ke [Vercel](https://vercel.com/) dan buat **New Project**.
3. Hubungkan repository GitHub Anda.
4. Pada bagian **Environment Variables** di Vercel, masukkan:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Klik **Deploy**.
6. Tunggu proses kompilasi (*build*) selesai, dan web CRM Anda sudah bisa diakses oleh seluruh tim!

---
*Dikembangkan oleh Tim IT Komukuna Studio - 2026*
