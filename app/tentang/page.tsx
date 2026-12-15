import { BookOpen, Heart, Target, Users } from 'lucide-react'
import type { Metadata } from 'next'
import AnimasiHalaman from '../../components/AnimasiHalaman'
import AnimasiSection from '../../components/AnimasiSection'
import { queryTentang } from '../utils/queries'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Tentang Sekolah',
  description: 'Profil sejarah, visi, misi, dan nilai-nilai inti pendidikan di sekolah kami.',
}

export default async function Tentang() {
  const tentang = await queryTentang()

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
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-11 h-11 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                        <BookOpen className="w-5 h-5" />
                      </div>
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
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-11 h-11 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                          <Target className="w-5 h-5" />
                        </div>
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
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-11 h-11 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                          <Heart className="w-5 h-5" />
                        </div>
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
                  <div className="flex items-center gap-3 mb-8">
                    <div className="w-11 h-11 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                      <Users className="w-5 h-5" />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900">Nilai-nilai Kami</h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[
                      {
                        title: 'Integritas',
                        desc: 'Menjunjung tinggi kejujuran dan transparansi dalam setiap tindakan',
                      },
                      {
                        title: 'Inovasi',
                        desc: 'Terus berinovasi dalam metode pembelajaran dan pengembangan diri',
                      },
                      {
                        title: 'Kolaborasi',
                        desc: 'Membangun kerja sama yang solid antara siswa, guru, dan orang tua',
                      },
                      {
                        title: 'Excellence',
                        desc: 'Berusaha mencapai keunggulan dalam setiap aspek pendidikan',
                      },
                      {
                        title: 'Respect',
                        desc: 'Menghargai perbedaan dan menghormati setiap individu',
                      },
                      {
                        title: 'Responsibility',
                        desc: 'Bertanggung jawab atas tindakan dan keputusan yang diambil',
                      },
                    ].map((nilai) => (
                      <div
                        key={nilai.title}
                        className="p-5 rounded-xl bg-slate-50 border border-slate-200/70"
                      >
                        <h3 className="font-bold text-base text-slate-900 mb-1.5">{nilai.title}</h3>
                        <p className="text-slate-600 text-sm leading-relaxed">{nilai.desc}</p>
                      </div>
                    ))}
                  </div>
                </section>
              </AnimasiSection>
            </div>
          ) : (
            <AnimasiSection>
              <div className="text-center py-16">
                <div className="w-16 h-16 bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <BookOpen className="w-8 h-8 text-primary/60" />
                </div>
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
