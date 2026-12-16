import { type NextRequest, NextResponse } from 'next/server'
import {
  queryBeritaList,
  queryEkstrakurikuler,
  queryFaq,
  queryFasilitas,
  queryGuru,
  queryIdentitasSekolah,
  queryPrestasi,
  queryProgram,
} from '../../utils/queries'
import { checkDistributedRateLimit } from '../../utils/rateLimit'

export interface SearchResultItem {
  id: string
  type: string
  title: string
  subtitle: string
  href: string
}

const STATIC_PAGES: SearchResultItem[] = [
  {
    id: 'page-ppdb',
    type: 'Layanan',
    title: 'Pendaftaran Siswa Baru (PPDB Online)',
    subtitle: 'Formulir pendaftaran, syarat, dan cek status penerimaan',
    href: '/pendaftaran',
  },
  {
    id: 'page-guru',
    type: 'Profil',
    title: 'Struktur Organisasi & Daftar Guru',
    subtitle: 'Bagan kepemimpinan sekolah dan tenaga pendidik resmi',
    href: '/guru',
  },
  {
    id: 'page-dokumen',
    type: 'Informasi',
    title: 'Kalender Agenda & Pusat Dokumen',
    subtitle: 'Jadwal akademik, brosur PPDB, dan dokumen resmi sekolah',
    href: '/dokumen',
  },
  {
    id: 'page-tentang',
    type: 'Profil',
    title: 'Tentang Sekolah, Visi & Misi',
    subtitle: 'Sejarah, nilai inti, dan profil lengkap sekolah',
    href: '/tentang',
  },
  {
    id: 'page-faq',
    type: 'Informasi',
    title: 'Tanya Jawab (FAQ)',
    subtitle: 'Jawaban pertanyaan umum orang tua & calon siswa',
    href: '/tanya-jawab',
  },
  {
    id: 'page-privasi',
    type: 'Legal',
    title: 'Kebijakan Privasi & Perlindungan Data',
    subtitle: 'Ketentuan pengelolaan data pribadi PPDB dan kontak',
    href: '/privasi',
  },
]

function matchesQuery(q: string, ...fields: Array<string | null | undefined>): boolean {
  return fields.some((field) => field?.toLowerCase().includes(q))
}

export async function GET(req: NextRequest) {
  const rateRes = await checkDistributedRateLimit(req, 'cari', 60, 60 * 1000)
  if (rateRes) return rateRes

  const rawQ = new URL(req.url).searchParams.get('q')?.trim() || ''
  if (rawQ.length < 2) {
    return NextResponse.json(
      { results: STATIC_PAGES },
      { headers: { 'Cache-Control': 'public, s-maxage=60' } }
    )
  }

  const q = rawQ.slice(0, 80).toLowerCase()

  const [berita, guru, program, fasilitas, ekskul, prestasi, faq, identitas] = await Promise.all([
    queryBeritaList(30),
    queryGuru(),
    queryProgram(),
    queryFasilitas(),
    queryEkstrakurikuler(),
    queryPrestasi(),
    queryFaq(),
    queryIdentitasSekolah(),
  ])

  const results: SearchResultItem[] = []

  for (const page of STATIC_PAGES) {
    if (matchesQuery(q, page.title, page.subtitle, page.type)) {
      results.push(page)
    }
  }

  for (const item of berita) {
    if (matchesQuery(q, item.judul, item.deskripsi)) {
      results.push({
        id: `berita-${item.id}`,
        type: 'Berita',
        title: item.judul,
        subtitle: item.deskripsi || 'Berita & Pengumuman Sekolah',
        href: `/berita/${item.id}`,
      })
    }
  }

  for (const node of identitas.struktur) {
    if (matchesQuery(q, node.jabatan, node.nama)) {
      results.push({
        id: `struktur-${node.id}`,
        type: 'Struktur',
        title: `${node.jabatan} — ${node.nama}`,
        subtitle: 'Susunan Struktur Organisasi Sekolah',
        href: '/guru',
      })
    }
  }

  for (const item of guru as Array<{ id: number; nama: string; jabatan: string }>) {
    if (matchesQuery(q, item.nama, item.jabatan)) {
      results.push({
        id: `guru-${item.id}`,
        type: 'Guru & Staff',
        title: item.nama,
        subtitle: item.jabatan,
        href: '/guru',
      })
    }
  }

  for (const item of program as Array<{ id: number; nama: string; deskripsi?: string }>) {
    if (matchesQuery(q, item.nama, item.deskripsi)) {
      results.push({
        id: `program-${item.id}`,
        type: 'Program',
        title: item.nama,
        subtitle: item.deskripsi || 'Program Unggulan Sekolah',
        href: '/program',
      })
    }
  }

  for (const item of fasilitas as Array<{
    id: number
    nama: string
    deskripsi?: string
    kategori?: string
  }>) {
    if (matchesQuery(q, item.nama, item.deskripsi, item.kategori)) {
      results.push({
        id: `fasilitas-${item.id}`,
        type: 'Fasilitas',
        title: item.nama,
        subtitle: item.kategori || item.deskripsi || 'Fasilitas Kampus',
        href: '/fasilitas',
      })
    }
  }

  for (const item of ekskul as Array<{
    id: number
    nama: string
    deskripsi?: string
    kategori?: string
  }>) {
    if (matchesQuery(q, item.nama, item.deskripsi, item.kategori)) {
      results.push({
        id: `ekskul-${item.id}`,
        type: 'Ekstrakurikuler',
        title: item.nama,
        subtitle: item.kategori || item.deskripsi || 'Kegiatan Ekstrakurikuler',
        href: '/ekstrakurikuler',
      })
    }
  }

  for (const item of prestasi as Array<{
    id: number
    judul: string
    deskripsi?: string
    tingkat?: string
  }>) {
    if (matchesQuery(q, item.judul, item.deskripsi, item.tingkat)) {
      results.push({
        id: `prestasi-${item.id}`,
        type: 'Prestasi',
        title: item.judul,
        subtitle: item.tingkat || item.deskripsi || 'Prestasi Siswa',
        href: '/prestasi',
      })
    }
  }

  for (const item of faq) {
    if (matchesQuery(q, item.pertanyaan, item.jawaban)) {
      results.push({
        id: `faq-${item.id}`,
        type: 'FAQ',
        title: item.pertanyaan,
        subtitle: item.jawaban,
        href: '/tanya-jawab',
      })
    }
  }

  for (const item of identitas.agenda) {
    if (matchesQuery(q, item.judul, item.tanggal, item.kategori, item.keterangan)) {
      results.push({
        id: `agenda-${item.id}`,
        type: 'Agenda',
        title: item.judul,
        subtitle: `${item.tanggal} · ${item.kategori}`,
        href: '/dokumen#agenda',
      })
    }
  }

  for (const doc of identitas.dokumen) {
    if (matchesQuery(q, doc.judul, doc.kategori)) {
      results.push({
        id: `dokumen-${doc.id}`,
        type: 'Dokumen',
        title: doc.judul,
        subtitle: doc.kategori,
        href: '/dokumen#dokumen',
      })
    }
  }

  return NextResponse.json(
    { results: results.slice(0, 20) },
    { headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60' } }
  )
}
