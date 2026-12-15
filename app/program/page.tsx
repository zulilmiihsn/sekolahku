import { BookOpen, CheckCircle, Clock, DollarSign, Users } from 'lucide-react'
import type { Metadata } from 'next'
import AnimasiHalaman from '../../components/AnimasiHalaman'
import AnimasiSection from '../../components/AnimasiSection'
import { queryProgram } from '../utils/queries'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Program Unggulan',
  description: 'Program akademik, pembinaan karakter, dan keterampilan unggulan sekolah.',
}

interface ProgramItem {
  id: number
  nama: string
  deskripsi: string
  kategori: string
  durasi?: string
  target?: string
  manfaat: string[]
  persyaratan: string[]
  biaya: number
  aktif: boolean
}

async function getProgram(): Promise<ProgramItem[]> {
  return (await queryProgram()) as ProgramItem[]
}

const getKategoriIcon = (kategori: string) => {
  switch (kategori.toLowerCase()) {
    case 'akademik':
      return <BookOpen className="w-6 h-6" />
    case 'non-akademik':
      return <Users className="w-6 h-6" />
    case 'ekstrakurikuler':
      return <Users className="w-6 h-6" />
    case 'pendidikan karakter':
      return <CheckCircle className="w-6 h-6" />
    case 'keterampilan':
      return <BookOpen className="w-6 h-6" />
    default:
      return <BookOpen className="w-6 h-6" />
  }
}

export default async function Program() {
  const program = await getProgram()

  // Filter hanya program yang aktif
  const activeProgram = program.filter((p) => p.aktif)

  // Group program by kategori
  const groupedProgram = activeProgram.reduce(
    (acc, item) => {
      if (!acc[item.kategori]) {
        acc[item.kategori] = []
      }
      acc[item.kategori].push(item)
      return acc
    },
    {} as Record<string, ProgramItem[]>
  )

  return (
    <AnimasiHalaman>
      <div className="min-h-[100dvh] bg-slate-50/70">
        <div className="container mx-auto px-4 py-16 max-w-6xl">
          <div className="text-center mb-16">
            <h1 className="text-4xl font-bold text-primary mb-4">Program Unggulan</h1>
            <p className="text-text/70 text-lg">Program-program terbaik yang kami tawarkan</p>
          </div>

          {Object.keys(groupedProgram).length > 0 ? (
            <div className="space-y-16">
              {Object.entries(groupedProgram).map(([kategori, data]) => (
                <AnimasiSection key={kategori}>
                  <section className="mb-16">
                    <div className="text-center mb-12">
                      <div className="inline-flex items-center gap-3 mb-4">
                        <div className="w-11 h-11 bg-primary/10 text-primary rounded-xl flex items-center justify-center">
                          {getKategoriIcon(kategori)}
                        </div>
                        <h2 className="text-3xl font-bold text-primary">{kategori}</h2>
                      </div>
                      <p className="text-text/60">Total {data.length} program</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {data.map((item) => (
                        <div
                          key={item.id}
                          className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-primary/40 transition-all duration-200 border border-slate-200/80"
                        >
                          <div className="flex items-start justify-between mb-4">
                            <div className="w-11 h-11 bg-primary/10 text-primary rounded-xl flex items-center justify-center">
                              {getKategoriIcon(item.kategori)}
                            </div>
                            <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                              Aktif
                            </span>
                          </div>

                          <h3 className="font-bold text-xl text-primary mb-3">{item.nama}</h3>
                          <p className="text-text/70 text-sm mb-4 line-clamp-3">{item.deskripsi}</p>

                          <div className="space-y-3 mb-6">
                            {item.durasi && (
                              <div className="flex items-center gap-2 text-sm text-text/60">
                                <Clock className="w-4 h-4" />
                                <span>Durasi: {item.durasi}</span>
                              </div>
                            )}
                            {item.target && (
                              <div className="flex items-center gap-2 text-sm text-text/60">
                                <Users className="w-4 h-4" />
                                <span>Target: {item.target}</span>
                              </div>
                            )}
                            {item.biaya > 0 && (
                              <div className="flex items-center gap-2 text-sm text-text/60">
                                <DollarSign className="w-4 h-4" />
                                <span>Biaya: Rp {item.biaya.toLocaleString()}</span>
                              </div>
                            )}
                          </div>

                          {item.manfaat.length > 0 && (
                            <div className="mb-4">
                              <h4 className="font-semibold text-sm text-primary mb-2">Manfaat:</h4>
                              <ul className="space-y-1">
                                {item.manfaat.slice(0, 3).map((manfaat) => (
                                  <li
                                    key={manfaat}
                                    className="flex items-start gap-2 text-xs text-text/70"
                                  >
                                    <CheckCircle className="w-3 h-3 text-green-500 mt-0.5 flex-shrink-0" />
                                    <span>{manfaat}</span>
                                  </li>
                                ))}
                                {item.manfaat.length > 3 && (
                                  <li className="text-xs text-text/50">
                                    +{item.manfaat.length - 3} manfaat lainnya
                                  </li>
                                )}
                              </ul>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>
                </AnimasiSection>
              ))}
            </div>
          ) : (
            <AnimasiSection>
              <div className="text-center py-16">
                <div className="w-16 h-16 bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <BookOpen className="w-8 h-8 text-primary/60" />
                </div>
                <h3 className="text-xl font-semibold text-primary mb-2">Belum ada program</h3>
                <p className="text-text/60">Program akan ditampilkan di sini</p>
              </div>
            </AnimasiSection>
          )}
        </div>
      </div>
    </AnimasiHalaman>
  )
}
