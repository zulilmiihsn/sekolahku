/**
 * Fallback content shown when the database is unreachable or a setting
 * has never been configured. Centralised so public queries and API
 * routes degrade to identical placeholders instead of diverging copies.
 */
export const DEFAULT_SITE_NAME = 'Sekolah Modern'

export const DEFAULT_KONTAK = {
  alamat: 'Jl. Pendidikan No. 123, Jakarta',
  email: 'info@sekolahmodern.com',
  telepon: '021-12345678',
  lat: '-6.2',
  lng: '106.816666',
}

export const DEFAULT_FAQ_ITEMS = [
  {
    id: 1,
    q: 'Bagaimana cara mendaftar?',
    a: 'Silakan kunjungi halaman Pendaftaran dan isi formulir yang tersedia.',
  },
  {
    id: 2,
    q: 'Apakah ada beasiswa?',
    a: 'Ya, tersedia program beasiswa untuk siswa berprestasi dan kurang mampu.',
  },
  {
    id: 3,
    q: 'Dimana lokasi sekolah?',
    a: 'Sekolah Modern berlokasi di pusat kota dengan akses mudah.',
  },
]

import type { StrukturNode } from './strukturHelpers'

export type { StrukturNode }

export interface AgendaItem {
  id: string
  judul: string
  tanggal: string
  kategori: string
  keterangan: string
}

export interface DokumenPublikItem {
  id: string
  judul: string
  kategori: string
  ukuran: string
  url: string
}

export interface TestimoniItem {
  id: string
  nama: string
  peran: string
  isi: string
}

export interface PilarBerandaItem {
  id: 'guru' | 'fasilitas' | 'prestasi' | 'ekstrakurikuler'
  href: string
  judul: string
  deskripsi: string
}

export interface TentangNilaiItem {
  judul: string
  deskripsi: string
}

export const DEFAULT_TENTANG_NILAI: TentangNilaiItem[] = [
  {
    judul: 'Integritas',
    deskripsi: 'Menjunjung tinggi kejujuran dan transparansi dalam setiap tindakan',
  },
  {
    judul: 'Inovasi',
    deskripsi: 'Terus berinovasi dalam metode pembelajaran dan pengembangan diri',
  },
  {
    judul: 'Kolaborasi',
    deskripsi: 'Membangun kerja sama yang solid antara siswa, guru, dan orang tua',
  },
  {
    judul: 'Excellence',
    deskripsi: 'Berusaha mencapai keunggulan dalam setiap aspek pendidikan',
  },
  {
    judul: 'Respect',
    deskripsi: 'Menghargai perbedaan dan menghormati setiap individu',
  },
  {
    judul: 'Responsibility',
    deskripsi: 'Bertanggung jawab atas tindakan dan keputusan yang diambil',
  },
]

/**
 * Normalizes `tentang.nilai` from either structured `{ judul, deskripsi }` objects
 * or legacy plain strings (`"Integritas"` or `"Integritas — Penjelasan"`).
 */
export function normalizeTentangNilai(raw: unknown): TentangNilaiItem[] {
  if (!Array.isArray(raw)) return []
  const items: TentangNilaiItem[] = []
  for (const entry of raw) {
    if (typeof entry === 'string') {
      const trimmed = entry.trim()
      if (!trimmed) continue
      const parts = trimmed.split(/\s+[—–-]\s+|:/)
      if (parts.length >= 2) {
        items.push({ judul: parts[0].trim(), deskripsi: parts.slice(1).join(':').trim() })
      } else {
        items.push({ judul: trimmed, deskripsi: '' })
      }
    } else if (entry && typeof entry === 'object') {
      const rec = entry as { judul?: unknown; title?: unknown; deskripsi?: unknown; desc?: unknown }
      const judul = String(rec.judul ?? rec.title ?? '').trim()
      const deskripsi = String(rec.deskripsi ?? rec.desc ?? '').trim()
      if (judul) items.push({ judul, deskripsi })
    }
  }
  return items
}

export const DEFAULT_BERANDA_PILAR: PilarBerandaItem[] = [
  {
    id: 'guru',
    href: '/guru',
    judul: 'Struktur & Guru',
    deskripsi: 'Susunan organisasi pimpinan serta daftar tenaga pendidik resmi.',
  },
  {
    id: 'fasilitas',
    href: '/fasilitas',
    judul: 'Fasilitas Kampus',
    deskripsi: 'Ruang kelas, laboratorium, perpustakaan, dan sarana pendukung.',
  },
  {
    id: 'prestasi',
    href: '/prestasi',
    judul: 'Prestasi Siswa',
    deskripsi: 'Rekam jejak capaian akademik, sains, olahraga, dan seni.',
  },
  {
    id: 'ekstrakurikuler',
    href: '/ekstrakurikuler',
    judul: 'Ekstrakurikuler',
    deskripsi: 'Pengembangan minat, bakat, dan kepemimpinan peserta didik.',
  },
]

export type MapStyleMode = 'tema' | 'gelap' | 'monokrom' | 'standar'

export interface IdentitasSekolah {
  npsn: string
  akreditasi: string
  tahunAkreditasi: string
  kurikulum: string
  whatsapp: string
  instagram: string
  facebook: string
  youtube: string
  kepsekNama: string
  kepsekJabatan: string
  kepsekSambutan: string
  kepsekFoto: string
  logoUrl: string
  heroMediaUrl: string
  heroJudul: string
  heroSubjudul: string
  heroCtaUtamaTeks: string
  heroCtaUtamaLink: string
  heroCtaSekunderTeks: string
  heroCtaSekunderLink: string
  berandaProfilJudul: string
  berandaPilar: PilarBerandaItem[]
  temaPrimary: string
  temaAccent: string
  temaDark: string
  petaGaya: MapStyleMode
  pengumumanAktif: boolean
  pengumumanTeks: string
  pengumumanLink: string
  agenda: AgendaItem[]
  dokumen: DokumenPublikItem[]
  testimoni: TestimoniItem[]
  struktur: StrukturNode[]
}

export const DEFAULT_IDENTITAS_SEKOLAH: IdentitasSekolah = {
  npsn: '20100001',
  akreditasi: 'A (Unggul)',
  tahunAkreditasi: '2024',
  kurikulum: 'Kurikulum Merdeka',
  whatsapp: '6281234567890',
  instagram: '',
  facebook: '',
  youtube: '',
  kepsekNama: 'Dr. Ahmad Wijaya, M.Pd.',
  kepsekJabatan: 'Kepala Sekolah',
  kepsekSambutan:
    'Selamat datang di portal resmi sekolah kami. Kami berkomitmen menghadirkan lingkungan belajar yang disiplin, inklusif, dan adaptif terhadap perkembangan ilmu pengetahuan serta karakter peserta didik.',
  kepsekFoto: '',
  logoUrl: '',
  heroMediaUrl: '',
  heroJudul: '',
  heroSubjudul:
    'Membentuk generasi berilmu, disiplin, dan berkarakter melalui lingkungan belajar yang nyaman, terstruktur, dan modern.',
  heroCtaUtamaTeks: '',
  heroCtaUtamaLink: '/pendaftaran',
  heroCtaSekunderTeks: 'Tentang Sekolah',
  heroCtaSekunderLink: '/tentang',
  berandaProfilJudul: 'Mengenal Sekolah Kami',
  berandaPilar: DEFAULT_BERANDA_PILAR,
  temaPrimary: '#005a9c',
  temaAccent: '#0284c7',
  temaDark: '#081c2e',
  petaGaya: 'tema',
  pengumumanAktif: true,
  pengumumanTeks: 'Penerimaan Peserta Didik Baru (PPDB) telah dibuka. Daftar online sekarang.',
  pengumumanLink: '/pendaftaran',
  agenda: [
    {
      id: 'ag-1',
      judul: 'Pendaftaran PPDB Gelombang 1',
      tanggal: 'Januari - Maret',
      kategori: 'PPDB',
      keterangan: 'Pendaftaran online dan verifikasi berkas calon siswa baru.',
    },
    {
      id: 'ag-2',
      judul: 'Penilaian Tengah Semester Genap',
      tanggal: 'Maret',
      kategori: 'Akademik',
      keterangan: 'Evaluasi capaian pembelajaran seluruh tingkat kelas.',
    },
    {
      id: 'ag-3',
      judul: 'Pekan Karya & Ekstrakurikuler',
      tanggal: 'Mei',
      kategori: 'Kegiatan',
      keterangan: 'Pameran proyek Kurikulum Merdeka dan pentas ekstrakurikuler.',
    },
  ],
  dokumen: [
    {
      id: 'doc-1',
      judul: 'Panduan & Alur PPDB',
      kategori: 'PPDB',
      ukuran: 'PDF • Informasi Resmi',
      url: '/pendaftaran',
    },
    {
      id: 'doc-2',
      judul: 'Daftar Program Unggulan & Kurikulum',
      kategori: 'Akademik',
      ukuran: 'Halaman Program',
      url: '/program',
    },
  ],
  testimoni: [
    {
      id: 'testi-1',
      nama: 'Ratna Kusuma',
      peran: 'Orang Tua Siswa Kelas XI',
      isi: 'Komunikasi guru dengan orang tua sangat terbuka, perkembangan belajar dan karakter anak terpantau dengan jelas.',
    },
    {
      id: 'testi-2',
      nama: 'Dimas Pratama',
      peran: 'Alumni 2024 • Mahasiswa Teknik Informatika',
      isi: 'Pembinaan olimpiade dan ekstrakurikuler teknologi sangat membantu persiapan saya masuk perguruan tinggi negeri.',
    },
  ],
  struktur: [
    {
      id: 'str-kepsek',
      jabatan: 'Kepala Sekolah',
      nama: 'Dr. Ahmad Wijaya, M.Pd.',
      parentId: null,
    },
    {
      id: 'str-tu',
      jabatan: 'Kepala Tata Usaha',
      nama: 'Siti Rahmawati, S.E.',
      parentId: 'str-kepsek',
    },
    {
      id: 'str-waka-kurikulum',
      jabatan: 'Wakil Kepala Bidang Kurikulum',
      nama: 'Budi Santoso, M.Pd.',
      parentId: 'str-kepsek',
    },
    {
      id: 'str-waka-kesiswaan',
      jabatan: 'Wakil Kepala Bidang Kesiswaan',
      nama: 'Nadia Kusuma, S.Pd.',
      parentId: 'str-kepsek',
    },
    {
      id: 'str-waka-sarpras',
      jabatan: 'Wakil Kepala Bidang Sarana & Prasarana',
      nama: 'Hendra Gunawan, S.T.',
      parentId: 'str-kepsek',
    },
    {
      id: 'str-guru',
      jabatan: 'Dewan Guru & Wali Kelas',
      nama: 'Seluruh Tenaga Pendidik',
      parentId: 'str-waka-kurikulum',
    },
    {
      id: 'str-bk',
      jabatan: 'Koordinator Bimbingan Konseling & Ekstrakurikuler',
      nama: 'Tim Pembina & BK',
      parentId: 'str-waka-kesiswaan',
    },
  ],
}
