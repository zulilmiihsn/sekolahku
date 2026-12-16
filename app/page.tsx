import { ArrowUpRight, Award, Building2, MapPin, Sparkles, Users } from 'lucide-react'
import Link from 'next/link'
import BeritaSection from '../components/BeritaSection'
import GaleriSection, { type GaleriSectionItem } from '../components/GaleriSection'
import HomeKontakSection from '../components/HomeKontakSection'
import { AnimatedStatsBand, InstitutionalMarquee } from '../components/HomeMotionSections'
import LazyPetaSekolah from '../components/LazyPetaSekolah'
import Hero from '../components/Sampul'
import {
  AgendaSection,
  AnnouncementBanner,
  DokumenPublikSection,
  PrincipalGreetingSection,
  TestimoniSection,
} from '../components/SchoolIdentitySections'
import ScrollReveal from '../components/ScrollReveal'
import {
  DEFAULT_BERANDA_PILAR,
  DEFAULT_IDENTITAS_SEKOLAH,
  type IdentitasSekolah,
  type PilarBerandaItem,
} from './utils/defaults'
import { logError } from './utils/logger'
import {
  queryBeritaList,
  queryGaleri,
  queryIdentitasSekolah,
  queryKontak,
  queryProgram,
  querySiteName,
} from './utils/queries'
import { getSettingValues, SETTING_KEYS } from './utils/settingsStore'
import { sanitizeHref } from './utils/urlHelpers'

export const revalidate = 60

interface HomeProgramItem {
  id: number
  nama: string
  deskripsi: string
  durasi?: string
}

const PILLAR_ICONS: Record<PilarBerandaItem['id'], typeof Users> = {
  guru: Users,
  fasilitas: Building2,
  prestasi: Award,
  ekstrakurikuler: Sparkles,
}

async function getServerData() {
  const fallbackData = {
    profil: {
      deskripsi:
        'Lembaga pendidikan formal yang berkomitmen menumbuhkan prestasi akademik, kedisiplinan, dan karakter peserta didik dalam lingkungan belajar yang aman serta modern.',
    },
    stats: { siswa: 0, guru: 0, staff: 0 },
    program: [] as HomeProgramItem[],
    berita: [] as Array<{
      id: number
      judul: string
      deskripsi: string
      konten?: string
      gambar?: string
      tanggal: string
    }>,
    galeri: [] as GaleriSectionItem[],
    kontak: { alamat: '', email: '', telepon: '', lat: '', lng: '' },
    identitas: DEFAULT_IDENTITAS_SEKOLAH as IdentitasSekolah,
  }

  try {
    const [settingsRes, beritaRes, programRes, galeriRes, kontakRes, identitasRes] =
      await Promise.allSettled([
        getSettingValues([
          SETTING_KEYS.deskripsi,
          SETTING_KEYS.jumlahSiswa,
          SETTING_KEYS.jumlahGuru,
          SETTING_KEYS.jumlahStaff,
        ]),
        queryBeritaList(3),
        queryProgram(),
        queryGaleri(6),
        queryKontak(),
        queryIdentitasSekolah(),
      ])

    const settingsMap = settingsRes.status === 'fulfilled' ? settingsRes.value : {}
    const profilData = settingsMap[SETTING_KEYS.deskripsi]
      ? { deskripsi: settingsMap[SETTING_KEYS.deskripsi] }
      : fallbackData.profil
    const statsData = {
      siswa: Number.parseInt(settingsMap[SETTING_KEYS.jumlahSiswa] || '0', 10) || 0,
      guru: Number.parseInt(settingsMap[SETTING_KEYS.jumlahGuru] || '0', 10) || 0,
      staff: Number.parseInt(settingsMap[SETTING_KEYS.jumlahStaff] || '0', 10) || 0,
    }

    const beritaData =
      beritaRes.status === 'fulfilled'
        ? beritaRes.value.map((r) => ({
            id: r.id,
            judul: r.judul,
            deskripsi: r.deskripsi,
            konten: '',
            gambar: r.gambar ?? undefined,
            tanggal: r.tanggal,
          }))
        : fallbackData.berita

    const programData: HomeProgramItem[] =
      programRes.status === 'fulfilled'
        ? programRes.value
            .filter((p) => p.aktif)
            .slice(0, 4)
            .map((p) => ({
              id: p.id,
              nama: p.nama,
              deskripsi: p.deskripsi,
              durasi: p.durasi ?? undefined,
            }))
        : fallbackData.program

    const galeriData: GaleriSectionItem[] =
      galeriRes.status === 'fulfilled'
        ? galeriRes.value.map((r) => ({
            id: r.id,
            judul: r.judul,
            deskripsi: r.deskripsi || '',
            foto: r.foto,
            kategori: r.kategori ?? undefined,
            tanggal: r.tanggal,
          }))
        : fallbackData.galeri

    const kontakData = kontakRes.status === 'fulfilled' ? kontakRes.value : fallbackData.kontak
    const identitasData =
      identitasRes.status === 'fulfilled' ? identitasRes.value : fallbackData.identitas

    return {
      profil: profilData,
      stats: statsData,
      program: programData,
      berita: beritaData,
      galeri: galeriData,
      kontak: kontakData,
      identitas: identitasData,
    }
  } catch (error) {
    logError(
      'Server data fetch error',
      error instanceof Error ? error.message : String(error),
      'HOME'
    )
    return fallbackData
  }
}

export default async function Home() {
  const [serverData, siteName] = await Promise.all([getServerData(), querySiteName()])
  const { profil, stats, program: programs, berita, galeri, kontak, identitas } = serverData
  const profilSectionTitle = identitas.berandaProfilJudul?.trim() || 'Mengenal Sekolah Kami'
  const berandaPillars =
    identitas.berandaPilar && identitas.berandaPilar.length > 0
      ? identitas.berandaPilar
      : DEFAULT_BERANDA_PILAR

  const marqueeItems = [
    identitas.kurikulum || 'Kurikulum Merdeka',
    identitas.akreditasi ? `Akreditasi ${identitas.akreditasi}` : 'Akreditasi A (Unggul)',
    ...berandaPillars.map((p) => p.judul),
    ...programs.map((p) => p.nama),
  ]

  const parsedLat = Number.parseFloat(kontak.lat)
  const parsedLng = Number.parseFloat(kontak.lng)
  const hasCoords = Number.isFinite(parsedLat) && Number.isFinite(parsedLng)

  return (
    <div>
      <AnnouncementBanner identitas={identitas} />
      <Hero initialSiteName={siteName} identitas={identitas} />
      <InstitutionalMarquee items={marqueeItems} />

      {/* Sambutan Kepala Sekolah */}
      <div className="bg-white border-b border-slate-200/80">
        <PrincipalGreetingSection identitas={identitas} />
      </div>

      {/* Angka & Pencapaian Sekolah (Animated Count-Up) */}
      <AnimatedStatsBand
        siswa={stats.siswa}
        guru={stats.guru}
        staff={stats.staff}
        akreditasi={identitas.akreditasi}
      />

      {/* Mengenal Sekolah Kami — Sticky Intro + Shared-Hairline 2x2 Bento */}
      <section
        id="profil"
        className="cv-auto py-20 sm:py-28 bg-slate-50/80 border-b border-slate-200/80"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <ScrollReveal className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
              <h2 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold text-slate-900 tracking-[-0.03em] leading-[1.08]">
                {profilSectionTitle}
              </h2>

              <p className="text-base sm:text-lg text-slate-600 leading-[1.75]">
                {profil.deskripsi}
              </p>

              <div className="pt-2">
                <Link
                  href="/tentang"
                  className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-brand-dark text-white hover:bg-primary text-sm font-semibold transition-colors duration-300 active:scale-[0.98]"
                >
                  <span>Baca Profil Lengkap</span>
                  <ArrowUpRight
                    className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </ScrollReveal>

            <ScrollReveal delayMs={90} className="lg:col-span-7">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-slate-200/90 rounded-2xl overflow-hidden border border-slate-200/90">
                {berandaPillars.map((pillar) => {
                  const Icon = PILLAR_ICONS[pillar.id] || Users
                  const safeHref = sanitizeHref(pillar.href, `/${pillar.id}`)
                  return (
                    <Link
                      key={pillar.id}
                      href={safeHref}
                      className="group relative bg-white p-6 sm:p-7 flex flex-col justify-between min-h-[205px] transition-colors duration-300 hover:bg-slate-50/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary active:scale-[0.99]"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-primary scale-x-0 origin-left transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                      />

                      <div className="flex items-center justify-between mb-6">
                        <Icon
                          className="w-5 h-5 text-primary transition-transform duration-300 group-hover:-translate-y-0.5"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />

                        {/* Kinetic double-arrow diagonal swap */}
                        <span
                          aria-hidden="true"
                          className="relative w-5 h-5 overflow-hidden text-slate-400 group-hover:text-primary transition-colors"
                        >
                          <ArrowUpRight className="w-5 h-5 absolute inset-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-full group-hover:-translate-y-full" />
                          <ArrowUpRight className="w-5 h-5 absolute inset-0 -translate-x-full translate-y-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0 group-hover:translate-y-0" />
                        </span>
                      </div>

                      <div>
                        <h3 className="font-bold text-slate-900 group-hover:text-primary transition-colors text-lg tracking-tight mb-2">
                          {pillar.judul}
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed">{pillar.deskripsi}</p>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Program Unggulan — Solid High-Contrast Dark Showcase */}
      <section id="program" className="cv-auto bg-brand-dark text-white py-20 sm:py-28">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
              <div className="max-w-xl">
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] leading-[1.1]">
                  Program Unggulan
                </h2>
                <p className="text-sm sm:text-base text-slate-300 mt-3 leading-relaxed">
                  Jalur pembinaan akademik, riset, dan karakter untuk mengasah potensi peserta didik
                  secara terarah.
                </p>
              </div>
              <Link
                href="/program"
                className="editorial-link group text-sm font-semibold text-sky-200 hover:text-white transition-colors flex-shrink-0"
              >
                <span>Lihat semua program</span>
                <ArrowUpRight
                  className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </ScrollReveal>

          {programs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-white/15 rounded-2xl overflow-hidden border border-white/15">
              {programs.map((program, idx) => (
                <ScrollReveal key={program.id} delayMs={idx * 75} className="flex">
                  <div className="group relative w-full bg-brand-dark hover:bg-white/[0.04] p-7 sm:p-9 transition-colors duration-300 flex flex-col justify-between gap-6">
                    <span
                      aria-hidden="true"
                      className="absolute top-0 left-0 right-0 h-[2px] bg-sky-300 scale-x-0 origin-left transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                    />
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="font-bold text-xl text-white tracking-tight group-hover:text-sky-100 transition-colors">
                        {program.nama}
                      </h3>
                      {program.durasi && (
                        <span className="text-xs font-medium text-sky-200/85 border border-white/15 px-2.5 py-1 rounded-md flex-shrink-0">
                          {program.durasi}
                        </span>
                      )}
                    </div>
                    <p className="text-slate-300 text-sm sm:text-[15px] leading-relaxed">
                      {program.deskripsi}
                    </p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          ) : (
            <ScrollReveal>
              <div className="rounded-2xl bg-white/[0.04] border border-white/15 p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-white tracking-tight">
                    Kurikulum &amp; Pembinaan Terpadu
                  </h3>
                  <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
                    Daftar program akademik, pembinaan olimpiade, dan pengembangan keterampilan
                    dapat dikelola langsung melalui portal admin sekolah.
                  </p>
                </div>
                <Link
                  href="/program"
                  className="group inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white text-brand-dark font-semibold text-sm hover:bg-sky-50 active:scale-[0.98] transition-all flex-shrink-0"
                >
                  <span>Buka Halaman Program</span>
                  <ArrowUpRight
                    className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </ScrollReveal>
          )}
        </div>
      </section>

      {/* Galeri Kegiatan — Asymmetric Photo Mosaic */}
      <section id="galeri" className="cv-auto py-20 sm:py-28 bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-[-0.03em] leading-[1.1]">
                Galeri Kegiatan
              </h2>
              <Link
                href="/galeri"
                className="editorial-link group text-sm font-semibold text-primary hover:text-accent transition-colors"
              >
                <span>Buka semua galeri</span>
                <ArrowUpRight
                  className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </ScrollReveal>

          {galeri.length > 0 ? (
            <GaleriSection initialGaleri={galeri} />
          ) : (
            <p className="text-center py-10 border-y border-slate-200 text-slate-500 text-sm sm:text-base">
              Belum ada foto galeri yang ditampilkan.
            </p>
          )}
        </div>
      </section>

      {/* Berita & Pengumuman — Newspaper Masthead Rule + Lead Story */}
      <section
        id="berita"
        className="cv-auto py-20 sm:py-28 bg-slate-50/80 border-b border-slate-200/80"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="border-t-2 border-slate-900 pt-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-[-0.03em] leading-[1.1]">
                Berita &amp; Pengumuman
              </h2>
              <Link
                href="/berita"
                className="editorial-link group text-sm font-semibold text-primary hover:text-accent transition-colors"
              >
                <span>Arsip berita</span>
                <ArrowUpRight
                  className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </ScrollReveal>
          <BeritaSection initialBerita={berita} />
        </div>
      </section>

      {/* Agenda Ledger + Dokumen Dossier */}
      <div className="cv-auto bg-white border-b border-slate-200/80">
        <AgendaSection agenda={identitas.agenda} />
        <DokumenPublikSection dokumen={identitas.dokumen} />
      </div>

      {/* Testimoni Orang Tua & Alumni */}
      <div className="cv-auto bg-slate-50/80 border-b border-slate-200/80">
        <TestimoniSection testimoni={identitas.testimoni} />
      </div>

      {/* Hubungi Kami */}
      <section id="kontak" className="cv-auto py-20 sm:py-28 bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-[-0.03em] leading-[1.1] mb-10">
              Hubungi Kami
            </h2>
          </ScrollReveal>
          <HomeKontakSection kontak={kontak} />
        </div>
      </section>

      {/* Lokasi Sekolah */}
      <section id="lokasi" className="cv-auto py-20 sm:py-28 bg-slate-50/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-[-0.03em] leading-[1.1]">
                Lokasi Sekolah
              </h2>
              {hasCoords && (
                <a
                  href={`https://www.google.com/maps?q=${parsedLat},${parsedLng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link group text-sm font-semibold text-primary hover:text-accent flex-shrink-0"
                >
                  <span>Buka di Google Maps</span>
                  <ArrowUpRight
                    className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              )}
            </div>
          </ScrollReveal>

          {hasCoords ? (
            <ScrollReveal variant="scale">
              <div className="rounded-2xl overflow-hidden border border-slate-200/90 bg-white">
                <div className="relative z-0 isolate">
                  <LazyPetaSekolah
                    lat={parsedLat}
                    lng={parsedLng}
                    alamat={kontak.alamat}
                    siteName={siteName}
                    defaultStyle={identitas.petaGaya}
                  />
                </div>
                <div className="px-5 py-4 sm:px-6 bg-white border-t border-slate-200/80 flex items-start sm:items-center gap-2.5 text-sm text-slate-700">
                  <MapPin
                    className="w-4 h-4 text-primary flex-shrink-0 mt-0.5 sm:mt-0"
                    aria-hidden="true"
                  />
                  <span className="font-medium">{kontak.alamat || 'Alamat sekolah'}</span>
                </div>
              </div>
            </ScrollReveal>
          ) : (
            <p className="py-6 text-slate-500">Informasi lokasi sekolah belum tersedia.</p>
          )}
        </div>
      </section>
    </div>
  )
}
