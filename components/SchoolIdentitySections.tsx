import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  ExternalLink,
  FileDown,
  Megaphone,
  Quote,
  ShieldCheck,
  User,
} from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import type {
  AgendaItem,
  DokumenPublikItem,
  IdentitasSekolah,
  TestimoniItem,
} from '../app/utils/defaults'

function sanitizeHref(raw: string): string | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  if (trimmed.startsWith('/') || trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed
  }
  return null
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('')
}

export function AnnouncementBanner({ identitas }: { identitas: IdentitasSekolah }) {
  if (!identitas.pengumumanAktif || !identitas.pengumumanTeks.trim()) return null
  const href = sanitizeHref(identitas.pengumumanLink)
  const isExternal = href ? href.startsWith('http://') || href.startsWith('https://') : false

  return (
    <div className="bg-primary text-white border-b border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-sm">
        <div className="flex items-start sm:items-center gap-2.5">
          <Megaphone className="w-4 h-4 text-sky-200 flex-shrink-0 mt-0.5 sm:mt-0" />
          <p className="font-medium leading-snug text-white/95">{identitas.pengumumanTeks}</p>
        </div>
        {href &&
          (isExternal ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg transition active:scale-[0.98] flex-shrink-0"
            >
              Selengkapnya
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : (
            <Link
              href={href}
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg transition active:scale-[0.98] flex-shrink-0"
            >
              Selengkapnya
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          ))}
      </div>
    </div>
  )
}

export function SchoolIdentityBadges({ identitas }: { identitas: IdentitasSekolah }) {
  const badges = [
    {
      key: 'npsn',
      label: 'NPSN Resmi',
      value: identitas.npsn || '-',
      sub: 'Terdaftar di Dapodik Kemendikbud',
      icon: ShieldCheck,
    },
    {
      key: 'akreditasi',
      label: 'Status Akreditasi',
      value: identitas.akreditasi || '-',
      sub: identitas.tahunAkreditasi
        ? `BAN-S/M · Berlaku sejak ${identitas.tahunAkreditasi}`
        : 'Terakreditasi BAN-S/M',
      icon: Award,
    },
    {
      key: 'kurikulum',
      label: 'Kurikulum Aktif',
      value: identitas.kurikulum || '-',
      sub: 'Pembelajaran berbasis kompetensi & karakter',
      icon: BookOpen,
    },
  ]

  return (
    <section
      aria-label="Identitas resmi sekolah"
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {badges.map((badge, idx) => {
          const Icon = badge.icon
          const colSpan =
            idx === 1 ? 'md:col-span-5' : idx === 0 ? 'md:col-span-3' : 'md:col-span-4'
          return (
            <div
              key={badge.key}
              className={`${colSpan} bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 flex items-start gap-4`}
            >
              <Icon
                className="w-5 h-5 text-primary mt-0.5 flex-shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">{badge.label}</p>
                <p className="text-lg font-bold text-slate-900 mt-0.5 truncate">{badge.value}</p>
                <p className="text-xs text-slate-500 mt-1">{badge.sub}</p>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export function PrincipalGreetingSection({ identitas }: { identitas: IdentitasSekolah }) {
  if (!identitas.kepsekSambutan.trim()) return null
  const safePhoto = sanitizeHref(identitas.kepsekFoto)
  const isUnoptimized = safePhoto
    ? !safePhoto.startsWith('/') && !safePhoto.includes('.supabase.co')
    : false

  return (
    <section
      id="sambutan"
      className="max-w-6xl mx-auto py-14 sm:py-20 px-4 sm:px-6 lg:px-8"
      aria-labelledby="sambutan-heading"
    >
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12">
        <div className="md:col-span-4 bg-gradient-to-b from-slate-100 to-slate-50 relative min-h-[280px] flex items-center justify-center border-b md:border-b-0 md:border-r border-slate-200/80">
          {safePhoto ? (
            <Image
              src={safePhoto}
              alt={identitas.kepsekNama || 'Kepala Sekolah'}
              fill
              unoptimized={isUnoptimized}
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover"
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-8 text-center">
              <div className="w-24 h-24 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-4">
                <User className="w-11 h-11" strokeWidth={1.6} aria-hidden="true" />
              </div>
              <p className="text-base font-bold text-slate-900">
                {identitas.kepsekNama || 'Kepala Sekolah'}
              </p>
              <p className="text-xs font-medium text-slate-500 mt-0.5">{identitas.kepsekJabatan}</p>
            </div>
          )}
        </div>

        <div className="md:col-span-8 p-7 sm:p-10 lg:p-12 flex flex-col justify-center relative">
          <Quote
            className="w-12 h-12 text-primary/[0.08] absolute top-6 right-8 pointer-events-none"
            aria-hidden="true"
          />
          <div className="flex items-center gap-3 mb-5">
            <span className="w-1 h-7 rounded-full bg-primary flex-shrink-0" aria-hidden="true" />
            <h2 id="sambutan-heading" className="text-2xl sm:text-3xl font-bold text-slate-900">
              Sambutan Kepala Sekolah
            </h2>
          </div>
          <p className="text-slate-600 leading-relaxed whitespace-pre-line text-base sm:text-lg relative">
            {identitas.kepsekSambutan}
          </p>
          <div className="mt-7 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-bold text-slate-900">{identitas.kepsekNama}</p>
              <p className="text-sm text-slate-500">{identitas.kepsekJabatan}</p>
            </div>
            <Link
              href="/tentang"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-accent transition-colors"
            >
              Visi &amp; Misi Sekolah
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export function AgendaSection({ agenda }: { agenda: AgendaItem[] }) {
  if (!agenda.length) return null

  return (
    <section
      id="agenda"
      className="max-w-6xl mx-auto py-14 sm:py-20 px-4 sm:px-6 lg:px-8"
      aria-labelledby="agenda-heading"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div className="flex items-center gap-3.5">
          <span className="w-1 h-7 rounded-full bg-primary flex-shrink-0" aria-hidden="true" />
          <h2 id="agenda-heading" className="text-2xl sm:text-3xl font-bold text-slate-900">
            Kalender &amp; Agenda Akademik
          </h2>
        </div>
        <Link
          href="/dokumen#agenda"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-accent transition"
        >
          Lihat Semua Agenda
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="relative">
        <div
          aria-hidden="true"
          className="hidden md:block absolute top-6 left-0 right-0 h-px bg-slate-200"
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {agenda.map((item, idx) => (
            <article key={item.id} className="relative flex flex-col">
              <div className="flex items-center gap-3 mb-4 relative z-10">
                <span className="w-9 h-9 rounded-full bg-white border-2 border-primary text-primary font-bold text-xs flex items-center justify-center flex-shrink-0">
                  0{idx + 1}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">
                  <Calendar className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                  {item.tanggal}
                </span>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm flex-1 flex flex-col justify-between gap-3">
                <div>
                  <span className="inline-block text-xs font-semibold text-primary mb-1.5">
                    {item.kategori}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 leading-snug">{item.judul}</h3>
                  {item.keterangan && (
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.keterangan}</p>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function DokumenCardContent({ doc, isExternal }: { doc: DokumenPublikItem; isExternal: boolean }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:border-primary/40 hover:shadow-md transition-all flex items-center justify-between gap-4 active:scale-[0.98] group">
      <div className="flex items-start gap-3.5 min-w-0">
        <FileDown
          className="w-5 h-5 text-primary mt-0.5 flex-shrink-0 group-hover:text-accent transition-colors"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <div className="min-w-0">
          <h3 className="text-base font-bold text-slate-900 truncate">{doc.judul}</h3>
          <p className="text-xs text-slate-500 mt-1">
            {doc.kategori}
            {doc.ukuran ? ` · ${doc.ukuran}` : ''}
          </p>
        </div>
      </div>
      <span className="text-slate-400 group-hover:text-primary flex-shrink-0 transition-colors">
        {isExternal ? <ExternalLink className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
      </span>
    </div>
  )
}

export function DokumenPublikSection({ dokumen }: { dokumen: DokumenPublikItem[] }) {
  if (!dokumen.length) return null

  return (
    <section
      id="dokumen"
      className="max-w-6xl mx-auto pb-14 sm:pb-20 px-4 sm:px-6 lg:px-8"
      aria-labelledby="dokumen-heading"
    >
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="w-1 h-7 rounded-full bg-primary flex-shrink-0" aria-hidden="true" />
          <div>
            <h2 id="dokumen-heading" className="text-2xl sm:text-3xl font-bold text-slate-900">
              Pusat Informasi &amp; Unduhan
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Panduan PPDB, daftar program, dan dokumen informasi resmi sekolah.
            </p>
          </div>
        </div>
        <Link
          href="/dokumen#dokumen"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-accent transition"
        >
          Semua Dokumen
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {dokumen.map((doc) => {
          const href = sanitizeHref(doc.url) || '/'
          const isExternal = href.startsWith('http://') || href.startsWith('https://')

          return isExternal ? (
            <a key={doc.id} href={href} target="_blank" rel="noopener noreferrer">
              <DokumenCardContent doc={doc} isExternal />
            </a>
          ) : (
            <Link key={doc.id} href={href}>
              <DokumenCardContent doc={doc} isExternal={false} />
            </Link>
          )
        })}
      </div>
    </section>
  )
}

export function TestimoniSection({ testimoni }: { testimoni: TestimoniItem[] }) {
  if (!testimoni.length) return null

  return (
    <section
      id="testimoni"
      className="max-w-6xl mx-auto py-14 sm:py-20 px-4 sm:px-6 lg:px-8"
      aria-labelledby="testimoni-heading"
    >
      <div className="mb-10 flex items-center gap-3.5">
        <span className="w-1 h-7 rounded-full bg-primary flex-shrink-0" aria-hidden="true" />
        <h2 id="testimoni-heading" className="text-2xl sm:text-3xl font-bold text-slate-900">
          Testimoni Orang Tua &amp; Alumni
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {testimoni.map((item) => (
          <figure
            key={item.id}
            className="bg-white rounded-2xl border border-slate-200/80 p-7 sm:p-8 shadow-sm flex flex-col justify-between gap-6 relative"
          >
            <Quote
              className="w-9 h-9 text-primary/15 absolute top-6 right-6 pointer-events-none"
              aria-hidden="true"
            />
            <blockquote className="text-slate-700 leading-relaxed text-base sm:text-lg pr-8">
              &ldquo;{item.isi}&rdquo;
            </blockquote>
            <figcaption className="pt-5 border-t border-slate-100 flex items-center gap-3.5">
              <div
                aria-hidden="true"
                className="w-10 h-10 rounded-full bg-primary/10 text-primary font-bold text-sm flex items-center justify-center flex-shrink-0"
              >
                {getInitials(item.nama)}
              </div>
              <div>
                <div className="font-bold text-slate-900 text-sm sm:text-base">{item.nama}</div>
                <div className="text-xs text-slate-500">{item.peran}</div>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
