import type { Metadata } from 'next'
import AnimasiHalaman from '../../components/AnimasiHalaman'
import { queryEkstrakurikuler } from '../utils/queries'
import EkstraClient from './EkstraClient'

export const revalidate = 120

export const metadata: Metadata = {
  title: 'Ekstrakurikuler',
  description: 'Kegiatan ekstrakurikuler pengembangan minat, bakat, dan kepemimpinan siswa.',
}

export default async function EkstrakurikulerPage() {
  const rows = await queryEkstrakurikuler()
  const ekstrakurikuler = rows.map((r) => ({
    id: r.id,
    nama: r.nama,
    deskripsi: r.deskripsi || '',
    kategori: r.kategori || 'Umum',
    pembina: r.pembina || '',
    jadwal: r.jadwal || '',
    kuota: 0,
    foto: Array.isArray(r.foto) ? r.foto[0] || '' : r.foto || '',
    aktif: true,
  }))

  return (
    <AnimasiHalaman>
      <div className="max-w-7xl mx-auto py-16 sm:py-24 px-4 sm:px-6 lg:px-8 min-h-[100dvh]">
        <div className="text-center mb-12">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-primary mb-4">
            Ekstrakurikuler
          </h1>
          <p className="text-gray-600 text-base sm:text-lg max-w-2xl mx-auto">
            Beragam kegiatan pengembangan minat, bakat, dan kepemimpinan siswa di luar jam
            pelajaran.
          </p>
        </div>
        <EkstraClient ekstrakurikuler={ekstrakurikuler} />
      </div>
    </AnimasiHalaman>
  )
}
