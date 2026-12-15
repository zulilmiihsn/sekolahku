import type { Metadata } from 'next'
import AnimasiHalaman from '../../components/AnimasiHalaman'
import { normalizeMediaUrl } from '../utils/media'
import { queryGaleri } from '../utils/queries'
import GaleriListClient, { type PublicGaleriItem } from './GaleriListClient'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Galeri Sekolah',
  description: 'Dokumentasi foto kegiatan akademik, ekstrakurikuler, dan prestasi siswa.',
}

export default async function GaleriPage() {
  const rows = await queryGaleri(50)
  const galeri: PublicGaleriItem[] = rows.map((r) => ({
    id: r.id,
    judul: r.judul,
    deskripsi: r.deskripsi || '',
    foto: normalizeMediaUrl(r.foto),
    tanggal: r.tanggal,
    kategori: r.kategori ?? undefined,
  }))

  return (
    <AnimasiHalaman>
      <div className="pt-16 min-h-[100dvh] bg-gradient-to-br from-background via-background to-primary/5">
        <div className="container mx-auto px-4 py-16 max-w-6xl">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold text-primary mb-4">Galeri Sekolah</h1>
            <p className="text-text/70 text-lg">
              Dokumentasi kegiatan akademik, ekstrakurikuler, dan prestasi siswa
            </p>
          </div>
          <GaleriListClient initialGaleri={galeri} />
        </div>
      </div>
    </AnimasiHalaman>
  )
}
