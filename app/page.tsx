import { ArrowUpRight, Award, Building2, Sparkles, Users } from 'lucide-react'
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
import { DEFAULT_IDENTITAS_SEKOLAH, type IdentitasSekolah } from './utils/defaults'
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

export const revalidate = 60

interface SectionProps {
  id: string
  title: string
  action?: { href: string; label: string }
  muted?: boolean
  children: React.ReactNode
}

function Section({ id, title, action, muted = false, children }: SectionProps) {
  return (
    <section
      id={id}
      className={`cv-auto py-14 sm:py-20 border-b border-slate-200/70 ${muted ? 'bg-slate-50/70' : 'bg-white'}`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8 sm:mb-10">
          <div className="flex items-center gap-3.5">
            <span className="w-1 h-7 rounded-full bg-primary flex-shrink-0" aria-hidden="true" />
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              {title}
            </h2>
          </div>
          {action && (
            <Link
              href={action.href}
              className="text-sm font-semibold text-primary hover:text-accent transition-colors inline-flex items-center gap-1"
            >
              {action.label} &rarr;
            </Link>
          )}
        </div>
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

const DIRECTORY_PILLARS = [
  {
    href: '/guru',
    title: 'Struktur & Guru',
    desc: 'Susunan organisasi pimpinan serta daftar tenaga pendidik resmi.',
    icon: Users,
  },
  {
    href: '/fasilitas',
    title: 'Fasilitas Kampus',
    desc: 'Ruang kelas, laboratorium, perpustakaan, dan sarana pendukung.',
    icon: Building2,
  },
  {
    href: '/prestasi',
    title: 'Prestasi Siswa',
    desc: 'Rekam jejak capaian akademik, sains, olahraga, dan seni.',
    icon: Award,
  },
  {
    href: '/ekstrakurikuler',
    title: 'Ekstrakurikuler',
    desc: 'Pengembangan minat, bakat, dan kepemimpinan peserta didik.',
    icon: Sparkles,
  },
]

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

  return (
    <div>
      <AnnouncementBanner identitas={identitas} />
      <Hero initialSiteName={siteName} identitas={identitas} />

      <div className="bg-slate-50/70 border-b border-slate-200/70">
        <PrincipalGreetingSection identitas={identitas} />
      </div>

      {/* Profil & 4-Pillar School Directory Bento */}
      <Section
        id="profil"
        title="Mengenal Sekolah Kami"
        action={{ href: '/tentang', label: 'Visi, Misi & Sejarah' }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5">
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              {profil.deskripsi}
            </p>
            <Link
              href="/tentang"
              className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-primary hover:text-white text-slate-800 text-sm font-semibold transition-colors active:scale-[0.98]"
            >
              Baca Profil Lengkap
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {DIRECTORY_PILLARS.map((pillar) => {
              const Icon = pillar.icon
              return (
                <Link
                  key={pillar.href}
                  href={pillar.href}
                  className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:bg-white hover:border-primary/40 hover:shadow-sm transition-all group active:scale-[0.98]"
                >
                  <div className="flex items-center justify-between mb-3">
                    <Icon
                      className="w-6 h-6 text-primary group-hover:text-accent transition-colors"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <ArrowUpRight
                      className="w-4 h-4 text-slate-400 group-hover:text-primary transition-colors"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="font-bold text-slate-900 text-base mb-1">{pillar.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{pillar.desc}</p>
                </Link>
              )
            })}
          </div>
        </div>
      </Section>

      {/* Deep-Blue Contrast Showcase Band — Program Unggulan */}
      <section id="program" className="bg-brand-dark text-white py-16 sm:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="flex items-center gap-3.5">
              <span className="w-1 h-7 rounded-full bg-sky-300 flex-shrink-0" aria-hidden="true" />
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Program Unggulan</h2>
            </div>
            <Link
              href="/program"
              className="text-sm font-semibold text-sky-200 hover:text-white transition-colors inline-flex items-center gap-1"
            >
              Lihat semua program &rarr;
            </Link>
          </div>

          {programs.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-5">
              {programs.map((program, idx) => (
                <div
                  key={program.id}
                  className="p-6 sm:p-7 rounded-2xl bg-white/[0.06] border border-white/15 hover:border-sky-300/50 transition-colors"
                >
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <span className="text-xs font-mono font-semibold text-sky-300">0{idx + 1}</span>
                    {program.durasi && (
                      <span className="text-xs text-sky-100/75">{program.durasi}</span>
                    )}
                  </div>
                  <h3 className="font-bold text-lg text-white mb-2">{program.nama}</h3>
                  <p className="text-sky-100/80 text-sm leading-relaxed">{program.deskripsi}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-white/[0.06] border border-white/15 p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <h3 className="text-lg font-bold text-white mb-1">
                  Kurikulum &amp; Pembinaan Terpadu
                </h3>
                <p className="text-sm text-sky-100/80 max-w-xl leading-relaxed">
                  Daftar program akademik, pembinaan olimpiade, dan pengembangan keterampilan dapat
                  dikelola langsung melalui portal admin sekolah.
                </p>
              </div>
              <Link
                href="/program"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-brand-dark font-semibold text-sm hover:bg-sky-50 active:scale-[0.98] transition-all flex-shrink-0"
              >
                Buka Halaman Program
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </section>

      <Section
        id="galeri"
        title="Galeri Kegiatan"
        action={{ href: '/galeri', label: 'Buka semua galeri' }}
      >
        {galeri.length > 0 ? (
          <GaleriSection initialGaleri={galeri} />
        ) : (
          <p className="text-center py-8 text-slate-500 text-sm sm:text-base">
            Belum ada foto galeri yang ditampilkan.
          </p>
        )}
      </Section>

      <Section
        id="berita"
        title="Berita & Pengumuman"
        action={{ href: '/berita', label: 'Arsip berita' }}
        muted
      >
        <BeritaSection initialBerita={berita} />
      </Section>

      <div className="cv-auto bg-white border-b border-slate-200/70">
        <AgendaSection agenda={identitas.agenda} />
        <DokumenPublikSection dokumen={identitas.dokumen} />
      </div>
      <div className="cv-auto bg-slate-50/70 border-b border-slate-200/70">
        <TestimoniSection testimoni={identitas.testimoni} />
      </div>

      <Section id="kontak" title="Hubungi Kami">
        <HomeKontakSection kontak={kontak} />
      </Section>

      <Section id="lokasi" title="Lokasi Sekolah" muted>
        {Number.isFinite(Number.parseFloat(kontak.lat)) &&
        Number.isFinite(Number.parseFloat(kontak.lng)) ? (
          <div className="space-y-4">
            <div className="relative z-0 isolate rounded-2xl overflow-hidden border border-slate-200/80 bg-white shadow-sm">
              <LazyPetaSekolah
                lat={Number.parseFloat(kontak.lat)}
                lng={Number.parseFloat(kontak.lng)}
                alamat={kontak.alamat}
              />
            </div>
            <div className="text-slate-600 text-sm">{kontak.alamat}</div>
          </div>
        ) : (
          <p className="py-4 text-slate-500">Informasi lokasi sekolah belum tersedia.</p>
        )}
      </Section>
    </div>
  )
}
