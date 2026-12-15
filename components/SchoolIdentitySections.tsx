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

export function AnnouncementBanner({ identitas }: { identitas: IdentitasSekolah }) {
  if (!identitas.pengumumanAktif || !identitas.pengumumanTeks.trim()) return null
  const href = sanitizeHref(identitas.pengumumanLink)
  const isExternal = href ? href.startsWith('http://') || href.startsWith('https://') : false

  return (
    <div className="bg-primary text-white border-b border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-sm">
        <div className="flex items-start sm:items-center gap-2.5">
          <Megaphone className="w-4 h-4 text-accent flex-shrink-0 mt-0.5 sm:mt-0" />
          <p className="font-medium leading-snug">{identitas.pengumumanTeks}</p>
        </div>
        {href &&
          (isExternal ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg transition active:scale-[0.98] flex-shrink-0"
            >
              Selengkapnya
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : (
            <Link
              href={href}
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg transition active:scale-[0.98] flex-shrink-0"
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
        ? `BAN-S/M • Berlaku sejak ${identitas.tahunAkreditasi}`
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
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10"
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
              <div className="p-2.5 rounded-xl bg-primary/10 text-primary flex-shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {badge.label}
                </p>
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
        <div className="md:col-span-4 bg-slate-100 relative min-h-[260px] flex items-center justify-center">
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
            <div className="flex flex-col items-center justify-center text-slate-400 p-8 text-center">
              <div className="w-20 h-20 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-3">
                <User className="w-10 h-10" />
              </div>
              <p className="text-sm font-semibold text-slate-700">
                {identitas.kepsekNama || 'Kepala Sekolah'}
              </p>
              <p className="text-xs text-slate-500">{identitas.kepsekJabatan}</p>
            </div>
          )}
        </div>

        <div className="md:col-span-8 p-6 sm:p-10 flex flex-col justify-center">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary mb-3">
            <Quote className="w-4 h-4 text-accent" />
            Sambutan Pimpinan
          </div>
          <h2 id="sambutan-heading" className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
            Komitmen Pendidikan Berkualitas
          </h2>
          <p className="text-slate-600 leading-relaxed whitespace-pre-line text-base sm:text-lg">
            {identitas.kepsekSambutan}
          </p>
          <div className="mt-6 pt-5 border-t border-slate-100">
            <p className="font-bold text-slate-900">{identitas.kepsekNama}</p>
            <p className="text-sm text-slate-500">{identitas.kepsekJabatan}</p>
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
      className="max-w-6xl mx-auto py-12 sm:py-16 px-4 sm:px-6 lg:px-8"
      aria-labelledby="agenda-heading"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-1">
            Kalender Akademik
          </p>
          <h2 id="agenda-heading" className="text-2xl sm:text-3xl font-bold text-slate-900">
            Agenda & Jadwal Penting
          </h2>
        </div>
        <Link
          href="/pendaftaran"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-accent transition"
        >
          Daftar PPDB Online
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {agenda.map((item) => (
          <article
            key={item.id}
            className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-primary/10 text-primary">
                  {item.kategori}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                  <Calendar className="w-3.5 h-3.5" />
                  {item.tanggal}
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 leading-snug">{item.judul}</h3>
              {item.keterangan && (
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.keterangan}</p>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

function DokumenCardContent({ doc, isExternal }: { doc: DokumenPublikItem; isExternal: boolean }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:border-primary/40 transition flex items-center justify-between gap-4 active:scale-[0.98]">
      <div className="flex items-start gap-3.5 min-w-0">
        <div className="p-2.5 rounded-xl bg-primary/10 text-primary flex-shrink-0">
          <FileDown className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-primary uppercase tracking-wider">
            {doc.kategori}
          </p>
          <h3 className="text-base font-bold text-slate-900 truncate mt-0.5">{doc.judul}</h3>
          {doc.ukuran && <p className="text-xs text-slate-500 mt-0.5">{doc.ukuran}</p>}
        </div>
      </div>
      <span className="text-primary flex-shrink-0">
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
      className="max-w-6xl mx-auto py-12 sm:py-16 px-4 sm:px-6 lg:px-8"
      aria-labelledby="dokumen-heading"
    >
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-1">
          Transparansi & Layanan
        </p>
        <h2 id="dokumen-heading" className="text-2xl sm:text-3xl font-bold text-slate-900">
          Pusat Informasi & Unduhan
        </h2>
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
      className="max-w-6xl mx-auto py-12 sm:py-16 px-4 sm:px-6 lg:px-8"
      aria-labelledby="testimoni-heading"
    >
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-1">
          Suara Komunitas
        </p>
        <h2 id="testimoni-heading" className="text-2xl sm:text-3xl font-bold text-slate-900">
          Testimoni Orang Tua & Alumni
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {testimoni.map((item) => (
          <figure
            key={item.id}
            className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-sm flex flex-col justify-between gap-5"
          >
            <div>
              <Quote className="w-7 h-7 text-accent/70 mb-3" />
              <blockquote className="text-slate-700 leading-relaxed text-base">
                &ldquo;{item.isi}&rdquo;
              </blockquote>
            </div>
            <figcaption className="pt-4 border-t border-slate-100">
              <div className="font-bold text-slate-900">{item.nama}</div>
              <div className="text-xs text-slate-500 mt-0.5">{item.peran}</div>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
