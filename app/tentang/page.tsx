import { BookOpen, Heart, Target, Users } from 'lucide-react'
import type { Metadata } from 'next'
import AnimasiHalaman from '../../components/AnimasiHalaman'
import AnimasiSection from '../../components/AnimasiSection'
import { DEFAULT_TENTANG_NILAI, normalizeTentangNilai } from '../utils/defaults'
import { queryTentang } from '../utils/queries'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Tentang Sekolah',
  description: 'Profil sejarah, visi, misi, dan nilai-nilai inti pendidikan di sekolah kami.',
}

export default async function Tentang() {
  const tentang = await queryTentang()
  const parsedNilai = tentang ? normalizeTentangNilai(tentang.nilai) : []
  const nilaiItems = parsedNilai.length > 0 ? parsedNilai : DEFAULT_TENTANG_NILAI

  return (
    <AnimasiHalaman>
      <div className="min-h-[100dvh] bg-slate-50/70">
        <div className="container mx-auto px-4 py-16 max-w-6xl">
          <div className="text-center mb-16">
            <h1 className="text-4xl font-bold text-primary mb-4">Tentang Sekolah</h1>
            <p className="text-text/70 text-lg">
              Mengenal lebih dekat visi, misi, dan sejarah sekolah kami
            </p>
          </div>

          {tentang ? (
            <div className="space-y-16">
              {/* Sejarah */}
              {tentang.sejarah && (
                <AnimasiSection>
                  <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200/80">
                    <div className="flex items-center gap-3 mb-5">
                      <BookOpen className="w-6 h-6 text-primary flex-shrink-0" strokeWidth={1.75} />
                      <h2 className="text-2xl font-bold text-slate-900">Sejarah</h2>
                    </div>
                    <p className="text-slate-600 leading-relaxed">{tentang.sejarah}</p>
                  </section>
                </AnimasiSection>
              )}

              {/* Visi Misi */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Visi */}
                {tentang.visi && (
                  <AnimasiSection>
                    <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200/80">
                      <div className="flex items-center gap-3 mb-5">
                        <Target className="w-6 h-6 text-primary flex-shrink-0" strokeWidth={1.75} />
                        <h2 className="text-2xl font-bold text-slate-900">Visi</h2>
                      </div>
                      <p className="text-slate-700 leading-relaxed text-lg font-medium">
                        {tentang.visi}
                      </p>
                    </section>
                  </AnimasiSection>
                )}

                {/* Misi */}
                {tentang.misi && tentang.misi.length > 0 && (
                  <AnimasiSection>
                    <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200/80">
                      <div className="flex items-center gap-3 mb-5">
                        <Heart className="w-6 h-6 text-primary flex-shrink-0" strokeWidth={1.75} />
                        <h2 className="text-2xl font-bold text-slate-900">Misi</h2>
                      </div>
                      <ul className="space-y-3">
                        {tentang.misi.map((misi: string, index: number) => (
                          <li key={misi} className="flex items-start gap-3">
                            <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                              <span className="text-primary text-xs font-bold">{index + 1}</span>
                            </div>
                            <p className="text-slate-600 leading-relaxed">{misi}</p>
                          </li>
                        ))}
                      </ul>
                    </section>
                  </AnimasiSection>
                )}
              </div>

              {/* Nilai-nilai */}
              <AnimasiSection>
                <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200/80">
                  <div className="flex items-center gap-3 mb-7">
                    <Users
                      className="w-6 h-6 text-primary flex-shrink-0"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <h2 className="text-2xl font-bold text-slate-900">Nilai-nilai Kami</h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {nilaiItems.map((nilai) => (
                      <div
                        key={`${nilai.judul}-${nilai.deskripsi}`}
                        className="p-5 rounded-xl bg-slate-50 border border-slate-200/70"
                      >
                        <h3 className="font-bold text-base text-slate-900 mb-1.5">{nilai.judul}</h3>
                        {nilai.deskripsi ? (
                          <p className="text-slate-600 text-sm leading-relaxed">
                            {nilai.deskripsi}
                          </p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </section>
              </AnimasiSection>
            </div>
          ) : (
            <AnimasiSection>
              <div className="text-center py-16">
                <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-4" strokeWidth={1.5} />
                <h3 className="text-xl font-semibold text-primary mb-2">
                  Informasi belum tersedia
                </h3>
                <p className="text-text/60">Informasi tentang sekolah akan ditampilkan di sini</p>
              </div>
            </AnimasiSection>
          )}
        </div>
      </div>
    </AnimasiHalaman>
  )
}
