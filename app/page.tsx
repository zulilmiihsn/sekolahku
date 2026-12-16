import { ArrowUpRight, Award, Building2, MapPin, Sparkles, Users } from 'lucide-react'
import Link from 'next/link'
import BeritaSection from '../components/BeritaSection'
import GaleriSection, { type GaleriSectionItem } from '../components/GaleriSection'
import HomeKontakSection from '../components/HomeKontakSection'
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
import { getSettingValue, SETTING_KEYS } from './utils/settingsStore'
import { sanitizeHref } from './utils/urlHelpers'

export const revalidate = 60

interface SectionProps {
  id: string
  index: string
  category: string
  title: string
  action?: { href: string; label: string }
  muted?: boolean
  children: React.ReactNode
}

function EditorialSection({
  id,
  index,
  category,
  title,
  action,
  muted = false,
  children,
}: SectionProps) {
  return (
    <section
      id={id}
      className={`cv-auto py-20 sm:py-28 border-b border-slate-200/80 ${muted ? 'bg-slate-50/80' : 'bg-white'}`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-semibold tracking-widest text-primary">
                  {index}
                </span>
                <span className="h-px w-10 bg-slate-300" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                  {category}
                </span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-[-0.03em] leading-[1.1]">
                {title}
              </h2>
            </div>
            {action && (
              <Link
                href={action.href}
                className="editorial-link group text-sm font-semibold text-primary hover:text-accent transition-colors"
              >
                <span>{action.label}</span>
                <ArrowUpRight
                  className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            )}
          </div>
        </ScrollReveal>
        {children}
      </div>
    </section>
  )
}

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
    const [profilRes, beritaRes, programRes, galeriRes, kontakRes, identitasRes] =
      await Promise.allSettled([
        getSettingValue(SETTING_KEYS.deskripsi),
        queryBeritaList(3),
        queryProgram(),
        queryGaleri(6),
        queryKontak(),
        queryIdentitasSekolah(),
      ])

    const profilData =
      profilRes.status === 'fulfilled' && profilRes.value
        ? { deskripsi: profilRes.value }
        : fallbackData.profil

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
  const { profil, program: programs, berita, galeri, kontak, identitas } = serverData
  const profilSectionTitle = identitas.berandaProfilJudul?.trim() || 'Mengenal Sekolah Kami'
  const berandaPillars =
    identitas.berandaPilar && identitas.berandaPilar.length > 0
      ? identitas.berandaPilar
      : DEFAULT_BERANDA_PILAR

  const parsedLat = Number.parseFloat(kontak.lat)
  const parsedLng = Number.parseFloat(kontak.lng)
  const hasCoords = Number.isFinite(parsedLat) && Number.isFinite(parsedLng)

  return (
    <div>
      <AnnouncementBanner identitas={identitas} />
      <Hero initialSiteName={siteName} identitas={identitas} />

      {/* 01 · Principal Editorial Spread */}
      <div className="bg-white architectural-grid-light border-b border-slate-200/80">
        <PrincipalGreetingSection identitas={identitas} />
      </div>

      {/* 02 · Sticky Editorial Profil + Shared-Hairline Architectural Bento */}
      <section
        id="profil"
        className="cv-auto py-20 sm:py-28 bg-slate-50/80 border-b border-slate-200/80"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <ScrollReveal className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-semibold tracking-widest text-primary">
                  02
                </span>
                <span className="h-px w-10 bg-slate-300" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                  Profil Institusi
                </span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold text-slate-900 tracking-[-0.03em] leading-[1.08]">
                {profilSectionTitle}
              </h2>

              <p className="text-base sm:text-lg text-slate-600 leading-[1.75]">
                {profil.deskripsi}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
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

            <ScrollReveal delayMs={100} className="lg:col-span-7">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-slate-200/90 rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm">
                {berandaPillars.map((pillar, idx) => {
                  const Icon = PILLAR_ICONS[pillar.id] || Users
                  const safeHref = sanitizeHref(pillar.href, `/${pillar.id}`)
                  return (
                    <Link
                      key={pillar.id}
                      href={safeHref}
                      className="group relative bg-white p-6 sm:p-7 flex flex-col justify-between min-h-[210px] transition-colors duration-300 hover:bg-slate-50/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary active:scale-[0.99]"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-primary scale-x-0 origin-left transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                      />

                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs font-semibold text-slate-400 group-hover:text-primary transition-colors tabular-nums">
                            0{idx + 1}
                          </span>
                          <Icon
                            className="w-5 h-5 text-primary transition-transform duration-300 group-hover:-translate-y-0.5"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        </div>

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

      {/* 03 · High-Contrast Dark Editorial Showcase — Program Unggulan */}
      <section
        id="program"
        className="cv-auto bg-brand-dark architectural-grid-dark text-white py-20 sm:py-28 relative overflow-hidden"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <ScrollReveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-14">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-semibold tracking-widest text-sky-300">
                    03
                  </span>
                  <span className="h-px w-10 bg-white/25" aria-hidden="true" />
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-200/80">
                    Keunggulan Akademik
                  </span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] leading-[1.1]">
                  Program Unggulan
                </h2>
              </div>
              <Link
                href="/program"
                className="editorial-link group text-sm font-semibold text-sky-200 hover:text-white transition-colors"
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
                <ScrollReveal key={program.id} delayMs={idx * 80} className="flex">
                  <div className="group relative w-full bg-brand-dark/95 hover:bg-white/[0.04] p-7 sm:p-9 transition-colors duration-300 flex flex-col justify-between gap-8">
                    <span
                      aria-hidden="true"
                      className="absolute top-0 left-0 right-0 h-[2px] bg-sky-300 scale-x-0 origin-left transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                    />
                    <div className="flex items-start justify-between gap-4">
                      <span className="font-mono text-4xl sm:text-5xl font-extrabold tracking-tighter text-white/15 group-hover:text-sky-300/60 transition-colors leading-none tabular-nums">
                        0{idx + 1}
                      </span>
                      {program.durasi && (
                        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-sky-200/85 border border-white/15 px-2.5 py-1 rounded-md">
                          {program.durasi}
                        </span>
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-xl text-white tracking-tight mb-2.5 group-hover:text-sky-100 transition-colors">
                        {program.nama}
                      </h3>
                      <p className="text-slate-300 text-sm sm:text-[15px] leading-relaxed">
                        {program.deskripsi}
                      </p>
                    </div>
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

      {/* 04 · Asymmetric Gallery Bento */}
      <EditorialSection
        id="galeri"
        index="04"
        category="Dokumentasi Kampus"
        title="Galeri Kegiatan"
        action={{ href: '/galeri', label: 'Buka semua galeri' }}
      >
        {galeri.length > 0 ? (
          <GaleriSection initialGaleri={galeri} />
        ) : (
          <p className="text-center py-10 border-y border-slate-200 text-slate-500 text-sm sm:text-base">
            Belum ada foto galeri yang ditampilkan.
          </p>
        )}
      </EditorialSection>

      {/* 05 · Newspaper Editorial Berita */}
      <EditorialSection
        id="berita"
        index="05"
        category="Kabar & Pengumuman"
        title="Berita Terbaru"
        action={{ href: '/berita', label: 'Arsip berita' }}
        muted
      >
        <BeritaSection initialBerita={berita} />
      </EditorialSection>

      {/* 06 & 07 · Agenda Ledger + Dokumen Dossier */}
      <div className="cv-auto bg-white border-b border-slate-200/80">
        <AgendaSection agenda={identitas.agenda} />
        <DokumenPublikSection dokumen={identitas.dokumen} />
      </div>

      {/* 08 · Asymmetric Dark/Light Testimoni Spread */}
      <div className="cv-auto bg-slate-50/80 border-b border-slate-200/80">
        <TestimoniSection testimoni={identitas.testimoni} />
      </div>

      {/* 09 · Editorial Kontak & Pesan */}
      <EditorialSection id="kontak" index="09" category="Layanan Informasi" title="Hubungi Kami">
        <HomeKontakSection kontak={kontak} />
      </EditorialSection>

      {/* 10 · Architectural Framed Map */}
      <EditorialSection id="lokasi" index="10" category="Peta Kampus" title="Lokasi Sekolah" muted>
        {hasCoords ? (
          <ScrollReveal variant="scale">
            <div className="rounded-2xl overflow-hidden border border-slate-200/90 bg-white shadow-sm">
              <div className="relative z-0 isolate">
                <LazyPetaSekolah lat={parsedLat} lng={parsedLng} alamat={kontak.alamat} />
              </div>
              <div className="px-5 py-4 sm:px-6 bg-white border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start sm:items-center gap-2.5 text-sm text-slate-700">
                  <MapPin
                    className="w-4 h-4 text-primary flex-shrink-0 mt-0.5 sm:mt-0"
                    aria-hidden="true"
                  />
                  <span className="font-medium">{kontak.alamat || 'Alamat sekolah'}</span>
                </div>
                <a
                  href={`https://www.google.com/maps?q=${parsedLat},${parsedLng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link group text-xs sm:text-sm font-semibold text-primary hover:text-accent flex-shrink-0"
                >
                  <span>Buka di Google Maps</span>
                  <ArrowUpRight
                    className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>
          </ScrollReveal>
        ) : (
          <p className="py-6 text-slate-500">Informasi lokasi sekolah belum tersedia.</p>
        )}
      </EditorialSection>
    </div>
  )
}
