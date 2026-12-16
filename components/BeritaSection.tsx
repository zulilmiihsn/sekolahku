import { ArrowRight, Calendar } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { formatDateID, isSafeUrl, shouldUnoptimizeImage } from '../app/utils/urlHelpers'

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

/** Pure Server Component displaying latest school news with zero client hydration cost. */
export default function BeritaSection({ initialBerita = [] }: BeritaSectionProps) {
  if (initialBerita.length === 0) {
    return (
      <div className="text-center py-6 sm:py-8">
        <Calendar
          className="w-8 h-8 text-slate-300 mx-auto mb-3"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <p className="text-slate-500 text-sm sm:text-base">Belum ada berita yang tersedia.</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
      {initialBerita.map((item) => {
        const safeImg = isSafeUrl(item.gambar) ? item.gambar : null
        return (
          <article
            key={item.id}
            className="bg-white rounded-xl sm:rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden hover:border-primary/40 transition-colors group"
          >
            {safeImg && (
              <div className="aspect-video relative bg-slate-100">
                <Image
                  src={safeImg}
                  alt={item.judul}
                  fill
                  unoptimized={shouldUnoptimizeImage(safeImg)}
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
              </div>
            )}
            <div className="p-4 sm:p-5">
              <h3 className="font-bold text-base sm:text-lg text-slate-900 mb-2 group-hover:text-primary transition-colors line-clamp-2">
                {item.judul}
              </h3>
              <div className="flex items-center gap-2 text-slate-500 text-xs sm:text-sm mb-3">
                <Calendar className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                <time dateTime={item.tanggal}>
                  {formatDateID(item.tanggal, {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </time>
              </div>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed line-clamp-2 mb-3 sm:mb-4">
                {item.deskripsi}
              </p>
              <Link
                href={`/berita/${item.id}`}
                className="inline-flex items-center gap-2 text-primary hover:text-accent font-semibold transition-colors group/link text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded"
                aria-label={`Baca artikel: ${item.judul}`}
              >
                Baca Selengkapnya
                <ArrowRight
                  className="w-3.5 h-3.5 group-hover/link:translate-x-1 transition-transform"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </article>
        )
      })}
    </div>
  )
}
