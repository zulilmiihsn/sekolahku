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

const CORPUS_TTL_MS = 30_000
let cachedCorpus: { expiresAt: number; items: SearchResultItem[] } | null = null

async function loadSearchCorpus(): Promise<SearchResultItem[]> {
  const now = Date.now()
  if (cachedCorpus && cachedCorpus.expiresAt > now) {
    return cachedCorpus.items
  }

  const [berita, guru, program, fasilitas, ekskul, prestasi, faq, identitas] = await Promise.all([
    queryBeritaList(50),
    queryGuru(),
    queryProgram(),
    queryFasilitas(),
    queryEkstrakurikuler(),
    queryPrestasi(),
    queryFaq(),
    queryIdentitasSekolah(),
  ])

  const items: SearchResultItem[] = [...STATIC_PAGES]

  for (const item of berita) {
    items.push({
      id: `berita-${item.id}`,
      type: 'Berita',
      title: item.judul,
      subtitle: item.deskripsi || 'Berita & Pengumuman Sekolah',
      href: `/berita/${item.id}`,
    })
  }

  for (const node of identitas.struktur) {
    items.push({
      id: `struktur-${node.id}`,
      type: 'Struktur',
      title: `${node.jabatan} — ${node.nama}`,
      subtitle: 'Susunan Struktur Organisasi Sekolah',
      href: '/guru',
    })
  }

  for (const item of guru) {
    items.push({
      id: `guru-${item.id}`,
      type: 'Guru & Staff',
      title: item.nama,
      subtitle: item.jabatan,
      href: '/guru',
    })
  }

  for (const item of program) {
    items.push({
      id: `program-${item.id}`,
      type: 'Program',
      title: item.nama,
      subtitle: item.deskripsi || 'Program Unggulan Sekolah',
      href: '/program',
    })
  }

  for (const item of fasilitas) {
    items.push({
      id: `fasilitas-${item.id}`,
      type: 'Fasilitas',
      title: item.nama,
      subtitle: item.kategori || item.deskripsi || 'Fasilitas Kampus',
      href: '/fasilitas',
    })
  }

  for (const item of ekskul) {
    items.push({
      id: `ekskul-${item.id}`,
      type: 'Ekstrakurikuler',
      title: item.nama,
      subtitle: item.kategori || item.deskripsi || 'Kegiatan Ekstrakurikuler',
      href: '/ekstrakurikuler',
    })
  }

  for (const item of prestasi) {
    items.push({
      id: `prestasi-${item.id}`,
      type: 'Prestasi',
      title: item.judul,
      subtitle: item.tingkat || item.deskripsi || 'Prestasi Siswa',
      href: '/prestasi',
    })
  }

  for (const item of faq) {
    items.push({
      id: `faq-${item.id}`,
      type: 'FAQ',
      title: item.q,
      subtitle: item.a,
      href: '/tanya-jawab',
    })
  }

  for (const item of identitas.agenda) {
    items.push({
      id: `agenda-${item.id}`,
      type: 'Agenda',
      title: item.judul,
      subtitle: `${item.tanggal} · ${item.kategori}`,
      href: '/dokumen#agenda',
    })
  }

  for (const doc of identitas.dokumen) {
    items.push({
      id: `dokumen-${doc.id}`,
      type: 'Dokumen',
      title: doc.judul,
      subtitle: doc.kategori,
      href: '/dokumen#dokumen',
    })
  }

  cachedCorpus = { expiresAt: now + CORPUS_TTL_MS, items }
  return items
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
  const corpus = await loadSearchCorpus()

  const results = corpus
    .filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q)
    )
    .slice(0, 20)

  return NextResponse.json(
    { results },
    { headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60' } }
  )
}
