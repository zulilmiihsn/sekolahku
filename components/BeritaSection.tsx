import { ArrowUpRight, Calendar } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { formatDateID, isSafeUrl, shouldUnoptimizeImage } from '../app/utils/urlHelpers'
import ScrollReveal from './ScrollReveal'

interface Berita {
  id: number
  judul: string
  deskripsi: string
  gambar?: string
  tanggal: string
  konten?: string
}

interface BeritaSectionProps {
  initialBerita?: Berita[]
}

/**
 * Editorial newspaper layout: featured lead story paired with hairline-separated
 * side dispatches (pure Server Component children inside progressive ScrollReveal).
 */
export default function BeritaSection({ initialBerita = [] }: BeritaSectionProps) {
  if (initialBerita.length === 0) {
    return (
      <div className="py-12 border-y border-slate-200 text-center">
        <Calendar
          className="w-7 h-7 text-slate-300 mx-auto mb-3"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <p className="text-slate-500 text-sm sm:text-base">Belum ada berita yang tersedia.</p>
      </div>
    )
  }

  const [lead, ...dispatches] = initialBerita
  const leadImg = isSafeUrl(lead.gambar) ? lead.gambar : null

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
      {/* Featured Lead Story */}
      <ScrollReveal
        variant="scale"
        className={dispatches.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'}
      >
        <article className="group">
          <Link href={`/berita/${lead.id}`} className="block focus:outline-none">
            {leadImg && (
              <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-slate-100 mb-5">
                <Image
                  src={leadImg}
                  alt={lead.judul}
                  fill
                  unoptimized={shouldUnoptimizeImage(leadImg)}
                  className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                  sizes="(max-width: 1024px) 100vw, 58vw"
                />
              </div>
            )}
            <div className="flex items-center gap-3 text-xs font-mono text-slate-500 mb-3">
              <span className="font-semibold text-primary uppercase tracking-[0.14em]">
                Sorotan Utama
              </span>
              <span aria-hidden="true">&middot;</span>
              <time dateTime={lead.tanggal}>{formatDateID(lead.tanggal)}</time>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-[-0.025em] leading-[1.18] group-hover:text-primary transition-colors mb-3">
              {lead.judul}
            </h3>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed line-clamp-3 mb-5">
              {lead.deskripsi}
            </p>
            <span className="editorial-link text-sm font-semibold text-primary group-hover:text-accent transition-colors">
              <span>Baca Artikel Lengkap</span>
              <ArrowUpRight
                className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </span>
          </Link>
        </article>
      </ScrollReveal>

      {/* Side Dispatches */}
      {dispatches.length > 0 && (
        <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-slate-200 pt-6 lg:pt-0 lg:pl-8 divide-y divide-slate-200">
          {dispatches.map((item, idx) => {
            const safeImg = isSafeUrl(item.gambar) ? item.gambar : null
            return (
              <ScrollReveal key={item.id} delayMs={(idx + 1) * 90}>
                <article className="group py-6 first:pt-0 last:pb-0">
                  <Link
                    href={`/berita/${item.id}`}
                    className="flex items-start gap-4 focus:outline-none"
                    aria-label={`Baca artikel: ${item.judul}`}
                  >
                    <div className="min-w-0 flex-1 space-y-2">
                      <time
                        dateTime={item.tanggal}
                        className="block font-mono text-[11px] text-slate-500"
                      >
                        {formatDateID(item.tanggal)}
                      </time>
                      <h3 className="font-bold text-base sm:text-lg text-slate-900 group-hover:text-primary transition-colors leading-snug line-clamp-2">
                        {item.judul}
                      </h3>
                      <p className="text-slate-600 text-xs sm:text-sm leading-relaxed line-clamp-2">
                        {item.deskripsi}
                      </p>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary pt-1">
                        <span>Selengkapnya</span>
                        <ArrowUpRight
                          className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </div>

                    {safeImg && (
                      <div className="relative w-24 h-24 sm:w-28 sm:h-24 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0">
                        <Image
                          src={safeImg}
                          alt={item.judul}
                          fill
                          unoptimized={shouldUnoptimizeImage(safeImg)}
                          className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                          sizes="120px"
                        />
                      </div>
                    )}
                  </Link>
                </article>
              </ScrollReveal>
            )
          })}
        </div>
      )}
    </div>
  )
}
