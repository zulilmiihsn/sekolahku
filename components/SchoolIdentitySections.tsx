import { ArrowRight, ArrowUpRight, Calendar, ExternalLink, FileDown, Megaphone } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import type {
  AgendaItem,
  DokumenPublikItem,
  IdentitasSekolah,
  TestimoniItem,
} from '../app/utils/defaults'
import {
  getInitials,
  isSafeExternalUrl,
  sanitizeHref,
  shouldUnoptimizeImage,
} from '../app/utils/urlHelpers'
import ScrollReveal from './ScrollReveal'

export function AnnouncementBanner({ identitas }: { identitas: IdentitasSekolah }) {
  if (!identitas.pengumumanAktif || !identitas.pengumumanTeks.trim()) return null
  const href = sanitizeHref(identitas.pengumumanLink)
  const isExternal = isSafeExternalUrl(href)

  return (
    <div className="bg-brand-dark text-white border-b border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs sm:text-sm">
        <div className="flex items-start sm:items-center gap-2.5">
          <span className="inline-flex h-2 w-2 rounded-full bg-sky-300 mt-1.5 sm:mt-0 flex-shrink-0 animate-pulse" />
          <Megaphone
            className="w-3.5 h-3.5 text-sky-300 flex-shrink-0 mt-0.5 sm:mt-0"
            aria-hidden="true"
          />
          <p className="font-medium leading-snug text-white/95">{identitas.pengumumanTeks}</p>
        </div>
        {href &&
          (isExternal ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1.5 text-xs font-semibold text-sky-200 hover:text-white transition-colors flex-shrink-0"
            >
              <span>Selengkapnya</span>
              <ExternalLink
                className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          ) : (
            <Link
              href={href}
              className="group inline-flex items-center gap-1.5 text-xs font-semibold text-sky-200 hover:text-white transition-colors flex-shrink-0"
            >
              <span>Selengkapnya</span>
              <ArrowRight
                className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          ))}
      </div>
    </div>
  )
}

export function PrincipalGreetingSection({ identitas }: { identitas: IdentitasSekolah }) {
  if (!identitas.kepsekSambutan.trim()) return null
  const safePhoto = sanitizeHref(identitas.kepsekFoto)
  const isUnoptimized = safePhoto ? shouldUnoptimizeImage(safePhoto) : false
  const initials = getInitials(identitas.kepsekNama || 'Kepala Sekolah')

  return (
    <section
      id="sambutan"
      className="max-w-6xl mx-auto py-20 sm:py-28 px-4 sm:px-6 lg:px-8"
      aria-labelledby="sambutan-heading"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
        {/* Left: Architectural Portrait Frame with Offset Hairline */}
        <ScrollReveal variant="scale" className="lg:col-span-5">
          <div className="relative group max-w-md mx-auto lg:max-w-none">
            <div
              aria-hidden="true"
              className="hidden sm:block absolute -bottom-3.5 -right-3.5 inset-0 rounded-2xl border border-primary/25 pointer-events-none transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1 group-hover:translate-y-1"
            />
            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-brand-dark architectural-grid-dark border border-slate-200/80 shadow-sm">
              {safePhoto ? (
                <>
                  <Image
                    src={safePhoto}
                    alt={identitas.kepsekNama || 'Kepala Sekolah'}
                    fill
                    unoptimized={isUnoptimized}
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-brand-dark/90 via-brand-dark/35 to-transparent"
                  />
                </>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-10 text-center">
                  <span
                    aria-hidden="true"
                    className="text-7xl sm:text-8xl font-extrabold tracking-tighter text-white/15 select-none leading-none"
                  >
                    {initials}
                  </span>
                  <span aria-hidden="true" className="mt-6 w-12 h-px bg-sky-300/60" />
                </div>
              )}

              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 text-white">
                <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-sky-200/90">
                  {identitas.kepsekJabatan || 'Kepala Sekolah'}
                </p>
                <p className="text-base sm:text-lg font-bold tracking-tight mt-0.5">
                  {identitas.kepsekNama || 'Kepala Sekolah'}
                </p>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Right: Editorial Lead Spread */}
        <ScrollReveal delayMs={110} className="lg:col-span-7">
          <div className="space-y-6 sm:space-y-8">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-semibold tracking-widest text-primary">
                01
              </span>
              <span className="h-px w-10 bg-slate-300" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Pimpinan Sekolah
              </span>
            </div>

            <h2
              id="sambutan-heading"
              className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold text-slate-900 tracking-[-0.03em] leading-[1.08]"
            >
              Sambutan Kepala Sekolah
            </h2>

            <div className="relative pl-6 sm:pl-8 border-l-2 border-primary/80">
              <p className="text-slate-700 leading-[1.78] whitespace-pre-line text-base sm:text-lg lg:text-[1.15rem]">
                {identitas.kepsekSambutan}
              </p>
            </div>

            <div className="pt-6 border-t border-slate-200/80 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-bold text-slate-900 text-base sm:text-lg tracking-tight">
                  {identitas.kepsekNama}
                </p>
                <p className="text-sm text-slate-500 mt-0.5">{identitas.kepsekJabatan}</p>
              </div>
              <Link
                href="/tentang"
                className="editorial-link group text-sm font-semibold text-primary hover:text-accent transition-colors"
              >
                <span>Visi, Misi &amp; Sejarah</span>
                <ArrowUpRight
                  className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}

export function AgendaSection({ agenda }: { agenda: AgendaItem[] }) {
  if (!agenda.length) return null

  return (
    <section
      id="agenda"
      className="max-w-6xl mx-auto py-20 sm:py-28 px-4 sm:px-6 lg:px-8"
      aria-labelledby="agenda-heading"
    >
      <ScrollReveal>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-semibold tracking-widest text-primary">
                06
              </span>
              <span className="h-px w-10 bg-slate-300" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Jadwal Semester
              </span>
            </div>
            <h2
              id="agenda-heading"
              className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-[-0.03em] leading-[1.1]"
            >
              Kalender &amp; Agenda Akademik
            </h2>
          </div>
          <Link
            href="/dokumen#agenda"
            className="editorial-link group text-sm font-semibold text-primary hover:text-accent transition-colors"
          >
            <span>Lihat Semua Agenda</span>
            <ArrowUpRight
              className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </ScrollReveal>

      {/* Swiss Editorial Schedule Ledger */}
      <div className="border-t border-slate-200 divide-y divide-slate-200">
        {agenda.map((item, idx) => (
          <ScrollReveal key={item.id} delayMs={idx * 70}>
            <article className="group relative py-6 sm:py-7 px-3 sm:px-5 -mx-3 sm:-mx-5 rounded-xl transition-colors duration-300 hover:bg-slate-50/90">
              <span
                aria-hidden="true"
                className="absolute left-0 top-3 bottom-3 w-[3px] rounded-full bg-primary scale-y-0 origin-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-y-100"
              />
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1.5">
                <div className="md:col-span-4 flex items-center gap-4">
                  <span className="font-mono text-2xl sm:text-3xl font-bold text-slate-300 group-hover:text-primary transition-colors tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800">
                    <Calendar
                      className="w-4 h-4 text-primary flex-shrink-0"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>{item.tanggal}</span>
                  </div>
                </div>

                <div className="md:col-span-6">
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 group-hover:text-primary transition-colors leading-snug">
                    {item.judul}
                  </h3>
                  {item.keterangan && (
                    <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                      {item.keterangan}
                    </p>
                  )}
                </div>

                <div className="md:col-span-2 md:text-right">
                  <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 group-hover:text-primary transition-colors">
                    {item.kategori}
                  </span>
                </div>
              </div>
            </article>
          </ScrollReveal>
        ))}
      </div>
    </section>
  )
}

function DokumenRowContent({
  doc,
  idx,
  isExternal,
}: {
  doc: DokumenPublikItem
  idx: number
  isExternal: boolean
}) {
  return (
    <div className="group relative py-5 sm:py-6 px-3 sm:px-5 -mx-3 sm:-mx-5 rounded-xl flex items-center justify-between gap-4 transition-colors duration-300 hover:bg-slate-50 active:scale-[0.99]">
      <div className="flex items-start sm:items-center gap-4 sm:gap-5 min-w-0">
        <span className="font-mono text-xs font-semibold text-slate-400 group-hover:text-primary transition-colors tabular-nums flex-shrink-0 mt-1 sm:mt-0">
          {String(idx + 1).padStart(2, '0')}
        </span>
        <FileDown
          className="w-5 h-5 text-primary flex-shrink-0 mt-0.5 sm:mt-0 transition-transform duration-300 group-hover:translate-y-0.5"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <div className="min-w-0">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-primary transition-colors truncate">
            {doc.judul}
          </h3>
          <p className="text-xs font-mono text-slate-500 mt-0.5">
            {doc.kategori}
            {doc.ukuran ? ` · ${doc.ukuran}` : ''}
          </p>
        </div>
      </div>

      <span className="relative overflow-hidden w-9 h-9 rounded-full border border-slate-200 group-hover:border-primary group-hover:bg-primary group-hover:text-white text-slate-500 flex items-center justify-center flex-shrink-0 transition-colors duration-300">
        {isExternal ? (
          <ExternalLink
            className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        ) : (
          <ArrowUpRight
            className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        )}
      </span>
    </div>
  )
}

export function DokumenPublikSection({ dokumen }: { dokumen: DokumenPublikItem[] }) {
  if (!dokumen.length) return null

  return (
    <section
      id="dokumen"
      className="max-w-6xl mx-auto pb-20 sm:pb-28 px-4 sm:px-6 lg:px-8"
      aria-labelledby="dokumen-heading"
    >
      <ScrollReveal>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-semibold tracking-widest text-primary">
                07
              </span>
              <span className="h-px w-10 bg-slate-300" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                Arsip Resmi
              </span>
            </div>
            <h2
              id="dokumen-heading"
              className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-[-0.03em] leading-[1.12]"
            >
              Pusat Informasi &amp; Unduhan
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Panduan PPDB, daftar program, dan dokumen informasi resmi yang dapat diakses orang tua
              dan calon siswa.
            </p>
            <div className="pt-2">
              <Link
                href="/dokumen#dokumen"
                className="editorial-link group text-sm font-semibold text-primary hover:text-accent transition-colors"
              >
                <span>Buka Semua Dokumen</span>
                <ArrowUpRight
                  className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-8 border-y border-slate-200 divide-y divide-slate-200">
            {dokumen.map((doc, idx) => {
              const href = sanitizeHref(doc.url, '/')
              const isExternal = isSafeExternalUrl(href)

              return isExternal ? (
                <a
                  key={doc.id}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <DokumenRowContent doc={doc} idx={idx} isExternal />
                </a>
              ) : (
                <Link key={doc.id} href={href} className="block">
                  <DokumenRowContent doc={doc} idx={idx} isExternal={false} />
                </Link>
              )
            })}
          </div>
        </div>
      </ScrollReveal>
    </section>
  )
}

export function TestimoniSection({ testimoni }: { testimoni: TestimoniItem[] }) {
  if (!testimoni.length) return null

  const [featured, ...rest] = testimoni

  return (
    <section
      id="testimoni"
      className="max-w-6xl mx-auto py-20 sm:py-28 px-4 sm:px-6 lg:px-8"
      aria-labelledby="testimoni-heading"
    >
      <ScrollReveal>
        <div className="mb-12 space-y-3">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-semibold tracking-widest text-primary">08</span>
            <span className="h-px w-10 bg-slate-300" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
              Suara Komunitas
            </span>
          </div>
          <h2
            id="testimoni-heading"
            className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-[-0.03em] leading-[1.1]"
          >
            Testimoni Orang Tua &amp; Alumni
          </h2>
        </div>
      </ScrollReveal>

      {/* Asymmetric Dark/Light Editorial Spread */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {featured && (
          <ScrollReveal
            variant="scale"
            className={rest.length > 0 ? 'lg:col-span-7 flex' : 'lg:col-span-12 flex'}
          >
            <figure className="w-full rounded-2xl bg-brand-dark architectural-grid-dark text-white p-8 sm:p-10 lg:p-12 flex flex-col justify-between gap-10 relative overflow-hidden">
              <span
                aria-hidden="true"
                className="font-serif text-[7rem] leading-none text-white/[0.08] absolute -top-2 right-6 select-none pointer-events-none"
              >
                &ldquo;
              </span>
              <blockquote className="text-xl sm:text-2xl lg:text-[1.65rem] font-medium leading-[1.45] tracking-[-0.015em] text-white/95 relative z-10">
                &ldquo;{featured.isi}&rdquo;
              </blockquote>
              <figcaption className="pt-6 border-t border-white/15 flex items-center gap-4 relative z-10">
                <div
                  aria-hidden="true"
                  className="w-11 h-11 rounded-full bg-white/10 border border-white/20 text-sky-200 font-bold text-sm flex items-center justify-center flex-shrink-0"
                >
                  {getInitials(featured.nama)}
                </div>
                <div>
                  <div className="font-bold text-white text-base">{featured.nama}</div>
                  <div className="text-xs text-sky-200/80 mt-0.5">{featured.peran}</div>
                </div>
              </figcaption>
            </figure>
          </ScrollReveal>
        )}

        {rest.length > 0 && (
          <div className="lg:col-span-5 flex flex-col gap-6">
            {rest.map((item, idx) => (
              <ScrollReveal key={item.id} delayMs={(idx + 1) * 90} className="flex-1 flex">
                <figure className="w-full bg-white rounded-2xl border border-slate-200/90 p-7 sm:p-8 flex flex-col justify-between gap-6 transition-colors duration-300 hover:border-primary/40">
                  <blockquote className="text-slate-700 leading-[1.7] text-base sm:text-[1.05rem]">
                    &ldquo;{item.isi}&rdquo;
                  </blockquote>
                  <figcaption className="pt-5 border-t border-slate-100 flex items-center gap-3.5">
                    <div
                      aria-hidden="true"
                      className="w-10 h-10 rounded-full bg-slate-100 text-brand-dark font-bold text-xs flex items-center justify-center flex-shrink-0"
                    >
                      {getInitials(item.nama)}
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 text-sm sm:text-base">
                        {item.nama}
                      </div>
                      <div className="text-xs text-slate-500">{item.peran}</div>
                    </div>
                  </figcaption>
                </figure>
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
