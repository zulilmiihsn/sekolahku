import type { Metadata } from 'next'
import AnimasiHalaman from '../../components/AnimasiHalaman'
import { normalizeMediaUrl } from '../utils/media'
import { queryPrestasi } from '../utils/queries'
import PrestasiClient, { type PrestasiItem } from './PrestasiClient'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Prestasi Sekolah',
  description: 'Daftar prestasi akademik dan non-akademik siswa di tingkat daerah hingga nasional.',
}

export default async function PrestasiPage() {
  const rows = await queryPrestasi()
  const prestasi: PrestasiItem[] = rows.map((r) => ({
    id: r.id,
    judul: r.judul,
    deskripsi: r.deskripsi || '',
    gambar: normalizeMediaUrl(r.foto),
    tanggal: r.created_at || `${r.tahun || new Date().getFullYear()}-01-01`,
    kategori: r.kategori || 'akademik',
    tingkat: r.tingkat || 'sekolah',
    pencapaian: r.pencapaian || '',
  }))

  return (
    <AnimasiHalaman>
      <div className="pt-16 min-h-[100dvh] bg-gradient-to-br from-background via-background to-primary/5">
        <div className="container mx-auto px-4 py-16 max-w-6xl">
          <div className="text-center mb-16">
            <h1 className="text-4xl font-bold text-primary mb-4">Prestasi Sekolah</h1>
            <p className="text-text/70 text-lg">Pencapaian dan prestasi yang membanggakan</p>
          </div>
          <PrestasiClient prestasi={prestasi} />
        </div>
      </div>
    </AnimasiHalaman>
  )
}
