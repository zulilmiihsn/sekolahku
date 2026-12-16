# Sekolah Modern

Portal profil sekolah, CMS admin, dan layanan Penerimaan Peserta Didik Baru (PPDB) online yang dibangun di atas Next.js App Router, React 19, Tailwind CSS v4, dan Supabase.

## Stack Teknologi

- **Framework:** Next.js 16 (App Router, Turbopack, ISR + on-demand `revalidatePath`)
- **UI & Styling:** React 19, Tailwind CSS 4, Lucide React
- **Database & Storage:** Supabase (PostgreSQL + RLS + Storage)
- **Validation & Auth:** Zod, JWT (`jose` / HTTP-only cookies), `bcryptjs`, rate limiting dengan dukungan adapter store terdistribusi
- **Tooling:** Bun, TypeScript 7, Biome 2, GitHub Actions CI

## Fitur Utama

### Portal Publik

- **Beranda Terpadu:** Banner pengumuman aktif, hero dengan CTA PPDB, kartu identitas resmi (NPSN, Akreditasi, Kurikulum), Sambutan Kepala Sekolah, Profil, Program Unggulan, Galeri, Berita, Kalender Akademik, Pusat Unduhan Dokumen, Testimoni, Kontak, Peta Lokasi (lazy-loaded Leaflet), dan tombol WhatsApp resmi.
- **Halaman Direktori:** Tentang (`/tentang`), Guru & Staff (`/guru`), Fasilitas (`/fasilitas`), Program (`/program`), Prestasi (`/prestasi`), Ekstrakurikuler (`/ekstrakurikuler`), Tanya Jawab (`/tanya-jawab`), Kebijakan Privasi (`/privasi`).
- **Berita & Galeri dengan Pencarian + Paginasi:** `/berita`, `/berita/[id]`, dan `/galeri`.
- **PPDB Online & Cek Status:** `/pendaftaran` menerbitkan kode registrasi `PPDB-YYYY-XXXX` dan menyediakan verifikasi status publik dengan kombinasi kode + email terdaftar serta persetujuan privasi data (UU PDP).
- **SEO & Shareability:** Metadata per halaman, dynamic `robots.txt`, `sitemap.xml`, `opengraph-image` (1200x630), dan JSON-LD `schema.org/School`.

### Panel Admin (`/admin`)

- Dashboard ringkasan KPI real-time.
- Manajemen PPDB (filter status, ubah status penerimaan, hapus data, ekspor CSV aman dari formula injection).
- Manajemen Identitas Resmi, Sambutan Kepala Sekolah, Banner Pengumuman, Agenda Akademik, Dokumen Publik, Testimoni, dan tautan media sosial.
- CRUD penuh untuk Berita, Guru & Kategori Guru, Fasilitas, Program, Prestasi, Galeri, Ekstrakurikuler, Profil, Kontak, dan FAQ dengan invalidasi cache ISR otomatis.

### Keamanan & Keandalan

- CSP berbasis nonce per-request pada rute dinamis/admin via `proxy.ts` dan header keamanan (`HSTS`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`).
- Guard autentikasi admin + validasi Zod pada seluruh mutation API route.
- Degradasi aman tanpa cache poisoning (`Cache-Control: no-store` + `X-Degraded: 1`) saat database tidak terjangkau, dengan proteksi `adminFetch` agar data default tidak menimpa data produksi.

## Persiapan & Menjalankan Lokal

1. Instal dependensi dengan Bun:

```bash
bun install
```

2. Salin `.env.example` menjadi `.env` dan lengkapi variabel lingkungan (lihat [app/utils/env.ts](app/utils/env.ts)):

```env
NEXT_PUBLIC_BASE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
JWT_SECRET=<minimal-32-karakter-acak>
JWT_EXPIRES_IN=7d
BCRYPT_ROUNDS=12
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW_MS=900000
LOG_LEVEL=info
```

3. Siapkan tabel PPDB, tabel kotak pesan, dan bucket penyimpanan media di Supabase SQL Editor menggunakan `scripts/create-pendaftaran-table.sql`, `scripts/create-pesan-table.sql`, dan `scripts/setup-storage.sql`, lalu jalankan seed admin bila belum tersedia.

4. Jalankan server pengembangan:

```bash
bun run dev
```

## Perintah Verifikasi & Produksi

```bash
bun run check        # Biome lint + format check
bun run check:fix    # Auto-fix formatting & lint
bun test             # Unit & API integration tests
bun run typecheck    # TypeScript check
bun run build        # Production build (Turbopack)
bun run start        # Jalankan build produksi
```
