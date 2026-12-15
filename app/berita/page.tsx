import type { Metadata } from 'next'
import AnimasiHalaman from '../../components/AnimasiHalaman'
import { queryBeritaList } from '../utils/queries'
import BeritaListClient, { type PublicBeritaItem } from './BeritaListClient'

export const revalidate = 120

export const metadata: Metadata = {
  title: 'Berita & Pengumuman',
  description: 'Berita terbaru, pengumuman resmi, dan agenda kegiatan sekolah.',
}

export default async function BeritaPage() {
  const rows = await queryBeritaList(50)
  const berita: PublicBeritaItem[] = rows.map((r) => ({
    id: r.id,
    judul: r.judul,
    deskripsi: r.deskripsi || '',
    gambar: r.gambar || '',
    tanggal: r.tanggal,
  }))

  return (
    <AnimasiHalaman>
      <div className="pt-16 min-h-[100dvh] bg-gradient-to-br from-background via-background to-primary/5">
        <div className="container mx-auto px-4 py-16 max-w-6xl">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold text-primary mb-4">Berita &amp; Pengumuman</h1>
            <p className="text-text/70 text-lg">
              Informasi terkini seputar kegiatan, prestasi, dan agenda sekolah
            </p>
          </div>
          <BeritaListClient initialBerita={berita} />
        </div>
      </div>
    </AnimasiHalaman>
  )
}
