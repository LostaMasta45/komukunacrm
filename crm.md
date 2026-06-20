# KOMUKUNA CONNECT CRM

## Customer Reactivation & WhatsApp Campaign Management System

Version: 1.0
Project Type: Internal CRM
Owner: Komukuna Studio
Branches:

* Komukuna Studio Sumobito
* Komukuna Studio Jombang

---

# 1. PROJECT OVERVIEW

Komukuna Connect CRM adalah sistem internal yang digunakan untuk mengelola database pelanggan, melakukan campaign promosi WhatsApp secara manual, memantau aktivitas admin, dan mengukur performa follow-up customer.

Sistem ini tidak menggunakan WhatsApp API dan tidak melakukan blast otomatis.

Sistem hanya membantu admin:

* Mengelola kontak pelanggan
* Membuat campaign promosi
* Menghasilkan pesan personal
* Membuat link WhatsApp siap kirim
* Melacak progress follow-up
* Menyimpan histori customer
* Mengukur performa admin

---

# 2. BUSINESS GOALS

Tujuan utama:

1. Mengaktifkan kembali pelanggan lama.
2. Mempermudah promosi studio.
3. Mengurangi pekerjaan manual admin.
4. Mencatat seluruh aktivitas follow-up.
5. Menghindari customer menerima promo berulang.
6. Menyediakan statistik marketing internal.
7. Menjadi pusat data customer Komukuna Studio.

---

# 3. USER ROLES

## Super Admin

Biasanya:

* Owner
* Manager

Hak akses:

* Melihat seluruh cabang
* Menambah admin
* Edit admin
* Hapus admin
* Import kontak
* Export kontak
* Membuat campaign
* Melihat seluruh statistik
* Melihat seluruh log
* Mengatur template
* Mengelola blacklist

---

## Admin

Biasanya:

* CS
* Admin Studio

Hak akses:

* Melihat cabangnya sendiri
* Membuat campaign
* Mengelola kontak cabang
* Mengirim promosi
* Update status customer
* Melihat statistik pribadi

Tidak dapat:

* Melihat cabang lain
* Menghapus database
* Export seluruh database

---

# 4. AUTHENTICATION

Provider:
Supabase Auth

Login:

* Email
* Password

Session:

* Secure Session
* Auto Refresh Token

Role Based Access Control:

* Super Admin
* Admin

---

# 5. BRANCH SYSTEM

Cabang:

## Sumobito

Branch Code:
SUM

## Jombang

Branch Code:
JBG

Setiap data wajib memiliki:

branch_id

Agar data antar cabang terpisah.

---

# 6. DASHBOARD

## Ringkasan

Menampilkan:

* Total Kontak
* Total Campaign
* Total Batch
* Total Follow Up
* Total Blacklist

---

## Statistik Hari Ini

* Follow Up Hari Ini
* Campaign Hari Ini
* Kontak Baru Hari Ini
* Kontak Selesai Hari Ini

---

## Statistik Bulan Ini

* Total Kontak Dihubungi
* Total Campaign
* Total Booking
* Conversion Rate

---

## Leaderboard Admin

Menampilkan:

* Nama Admin
* Total Follow Up
* Total Completed
* Conversion Rate

---

# 7. CONTACT MANAGEMENT

## Import CSV

Format:

Nama,NomorWA

Contoh:

Siti,628123456789
Budi,628987654321

---

## Import VCF

Mendukung:

* .vcf
* .vcard

---

## Validasi Nomor

Sistem otomatis:

* Menghapus spasi
* Menghapus karakter aneh
* Menghapus simbol
* Konversi ke format internasional

Contoh:

08123456789

menjadi:

628123456789

---

## Duplicate Detection

Jika nomor sudah ada:

Pilihan:

* Skip
* Update
* Replace

---

# 8. CUSTOMER PROFILE

Setiap customer memiliki halaman profil.

Field:

* Nama Lengkap
* Nomor WA
* Cabang
* Tags
* Status
* Total Campaign
* Last Contacted
* Last Response
* Notes
* Created At

---

# 9. CUSTOMER TAG SYSTEM

Multi Tag Support

Contoh:

* Graduation
* Couple
* Family
* Birthday
* Member
* VIP
* Repeat Customer
* Self Photo
* Wedding
* Group

---

# 10. CUSTOMER STATUS

Status:

pending
processing
completed
skip
blacklist

Keterangan:

pending:
Belum pernah dihubungi.

processing:
Link sudah disalin.

completed:
Sudah dikirim.

skip:
Dilewati.

blacklist:
Jangan dihubungi lagi.

---

# 11. CUSTOMER RESPONSE TRACKING

Setelah follow-up admin wajib memilih hasil.

Pilihan:

* Tertarik
* Sudah Booking
* Belum Respon
* Nomor Tidak Aktif
* Hubungi Lagi Nanti
* Menolak Promo
* Salah Nomor

Data ini digunakan untuk statistik.

---

# 12. CAMPAIGN MANAGEMENT

## Create Campaign

Field:

Nama Campaign

Deskripsi

Tanggal Mulai

Tanggal Selesai

Target Customer

Jumlah Customer

---

## Jenis Campaign

* Promo Self Photo
* Promo Graduation
* Promo Family
* Promo Couple
* Promo Birthday
* Promo Member
* Promo Musiman
* Custom

---

# 13. CAMPAIGN FILTER

Filter berdasarkan:

* Cabang
* Tag
* Status
* Last Contact
* Belum Pernah Dihubungi
* Sudah Pernah Dihubungi
* VIP
* Member

---

# 14. AI COPYWRITING ENGINE

Admin hanya mengisi:

Judul Promo

Deskripsi Promo

Benefit

Deadline

CTA

AI menghasilkan:

* Pesan promosi
* CTA
* Variasi kalimat
* Variasi emoji
* Bahasa santai
* Bahasa formal

---

# 15. SPINTAX ENGINE

Contoh:

{Halo|Hai|Selamat siang} Kak {nama}

{Ada promo spesial|Ada kabar baik|Info menarik}

Tujuan:

Menghindari pesan identik.

Setiap customer mendapatkan variasi berbeda.

---

# 16. WHATSAPP LINK GENERATOR

Format:

https://wa.me/628xxxxxx?text=encoded_message

Pesan otomatis:

* Nama customer
* Variasi pesan
* CTA

---

# 17. BATCH SYSTEM

Admin memilih:

10
20
50
100

kontak.

Sistem membuat:

Batch #001
Batch #002
Batch #003

dst.

---

# 18. FOLLOW UP WORKFLOW

1. Login
2. Buat Campaign
3. Generate Batch
4. Pilih Customer
5. Klik Salin Link
6. Sistem update status menjadi Processing
7. Sistem membuat log
8. Admin mengirim pesan
9. Klik Sudah Dikirim
10. Status menjadi Completed

---

# 19. AUTO LOGGING SYSTEM

Semua aktivitas wajib dicatat.

Contoh:

Admin Login

Import Kontak

Create Campaign

Generate Batch

Copy Link

Complete Follow Up

Blacklist Customer

Edit Customer

Delete Customer

---

# 20. ACTIVITY LOGS

Field:

* User
* Action
* Module
* Customer
* Campaign
* Timestamp
* Metadata

---

# 21. PERFORMANCE ANALYTICS

Per Admin:

* Total Follow Up
* Total Completed
* Total Skip
* Total Blacklist
* Total Booking
* Conversion Rate

---

# 22. CUSTOMER TIMELINE

Menampilkan histori customer.

Contoh:

12 Januari 2026
Import Customer

18 Februari 2026
Campaign Graduation

5 Mei 2026
Promo Family

18 Juni 2026
Booking

---

# 23. BLACKLIST MANAGEMENT

Blacklist Customer

Alasan:

* Menolak Promo
* Salah Nomor
* Tidak Aktif
* Request Stop

Blacklist tidak akan muncul lagi di campaign.

---

# 24. SMART REMINDER

Notifikasi:

Customer belum dihubungi 90 hari

Customer VIP belum dihubungi 60 hari

Customer pernah booking tapi belum follow up 180 hari

---

# 25. DATABASE (SUPABASE)

Tables:

branches

users

contacts

contact_tags

campaigns

campaign_batches

batch_contacts

contact_interactions

activity_logs

templates

blacklists

notifications

---

# 26. STORAGE

Supabase Storage

Digunakan untuk:

* Foto campaign
* Asset promosi
* Import file CSV
* Import file VCF

---

# 27. ROW LEVEL SECURITY

Admin Sumobito:

Hanya melihat data Sumobito.

Admin Jombang:

Hanya melihat data Jombang.

Super Admin:

Melihat seluruh data.

---

# 28. UI/UX PRINCIPLES

Tujuan utama:

Admin dapat melakukan follow-up secepat mungkin.

Prinsip:

* Minimal klik
* Mobile friendly
* Fast loading
* Card based
* Modern dashboard
* Clean layout
* Dark mode support

---

# 29. DESIGN SYSTEM

Brand:

Komukuna Studio

Color Palette:

Primary Purple
Primary Pink
White
Gray

Typography:

Poppins

Components:

* Cards
* Data Tables
* Statistic Widgets
* Modal Forms
* Activity Timeline
* Badge Status

---

# 30. TECH STACK

Frontend:

* Next.js 15
* TypeScript
* Tailwind CSS
* Shadcn UI
* TanStack Query
* React Hook Form
* Zod

Backend:

* Supabase

Authentication:

* Supabase Auth

Database:

* PostgreSQL

Storage:

* Supabase Storage

Deployment:

* Vercel

Analytics:

* Custom Internal Analytics

---

# SUCCESS METRICS

Target MVP:

* 16.000+ kontak tersimpan
* 5.000+ follow-up per bulan
* Tracking 100% aktivitas admin
* Generate campaign kurang dari 30 detik
* Follow-up customer kurang dari 5 detik per customer
* Dashboard realtime untuk owner dan admin
