import { Users } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import AnimasiHalaman from '../../components/AnimasiHalaman'
import { queryGuru } from '../utils/queries'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Guru & Staff',
  description: 'Daftar tenaga pendidik dan kependidikan profesional sekolah kami.',
}

interface GuruRow {
  id: number
  nama: string
  jabatan: string
  foto?: string
  kategori?: string
}

export default async function GuruPage() {
  const guruList = (await queryGuru()) as GuruRow[]

  const grouped = guruList.reduce<Record<string, GuruRow[]>>((acc, item) => {
    const key = item.kategori || 'guru'
    if (!acc[key]) acc[key] = []
    acc[key].push(item)
    return acc
  }, {})

  const categoryLabels: Record<string, string> = {
    kepala_sekolah: 'Kepala Sekolah',
    wakil_kepala: 'Wakil Kepala Sekolah',
    guru: 'Tenaga Pendidik (Guru)',
    staff: 'Tenaga Kependidikan (Staff)',
  }

  return (
    <AnimasiHalaman>
      <div className="max-w-7xl mx-auto py-16 sm:py-24 px-4 sm:px-6 lg:px-8 min-h-[100dvh]">
        <div className="text-center mb-12">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-primary mb-4">
            Guru &amp; Staff
          </h1>
          <p className="text-gray-600 text-base sm:text-lg max-w-2xl mx-auto">
            Tenaga pendidik dan kependidikan profesional yang berdedikasi membimbing peserta didik.
          </p>
        </div>

        {guruList.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <h2 className="text-xl font-semibold text-primary mb-1">
              Belum ada data guru &amp; staff
            </h2>
            <p className="text-gray-500 text-sm">Data akan segera diperbarui oleh admin sekolah.</p>
          </div>
        ) : (
          <div className="space-y-12">
            {Object.entries(grouped).map(([key, members]) => (
              <section key={key}>
                <h2 className="text-2xl font-bold text-primary mb-6">
                  {categoryLabels[key] || key.replace(/_/g, ' ')}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {members.map((item) => (
                    <div
                      key={item.id}
                      className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col items-center text-center hover:shadow-md transition-shadow"
                    >
                      <div className="relative w-24 h-24 rounded-full overflow-hidden bg-primary/10 flex items-center justify-center mb-4">
                        {item.foto ? (
                          <Image
                            src={item.foto}
                            alt={item.nama}
                            fill
                            sizes="96px"
                            className="object-cover"
                          />
                        ) : (
                          <Users className="w-10 h-10 text-primary" />
                        )}
                      </div>
                      <h3 className="font-bold text-gray-900 text-base">{item.nama}</h3>
                      <p className="text-sm text-gray-600 mt-1">{item.jabatan}</p>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </AnimasiHalaman>
  )
}
