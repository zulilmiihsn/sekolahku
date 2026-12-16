'use client'

import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react'
import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import { logError } from '../app/utils/logger'
import { isSafeUrl, shouldUnoptimizeImage } from '../app/utils/urlHelpers'
import { useFocusTrap } from '../app/utils/useFocusTrap'
import { LoadingSpinner } from './LoadingSpinner'
import ScrollReveal from './ScrollReveal'

export interface GaleriSectionItem {
  id: number
  judul: string
  deskripsi: string
  foto: string[]
  kategori?: string
  tanggal: string
}

interface GaleriSectionProps {
  initialGaleri?: GaleriSectionItem[]
}

/**
 * Asymmetric editorial gallery bento with cinematic hover captions and
 * accessible keyboard-navigable lightbox modal.
 */
export default function GaleriSection({ initialGaleri }: GaleriSectionProps) {
  const hasInitial = initialGaleri !== undefined
  const [galeri, setGaleri] = useState<GaleriSectionItem[]>(initialGaleri ?? [])
  const [loading, setLoading] = useState(!hasInitial)
  const [selectedImage, setSelectedImage] = useState<{
    item: GaleriSectionItem
    index: number
  } | null>(null)
  const [currentSlide, setCurrentSlide] = useState(0)
  const lightboxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (hasInitial) return

    let active = true
    const fetchGaleri = async () => {
      try {
        const res = await fetch('/api/galeri?limit=6')
        if (res.ok && active) {
          const response = await res.json()
          const raw = Array.isArray(response) ? response : response.data || []
          setGaleri(
            raw.map(
              (r: {
                id: number
                judul: string
                deskripsi?: string
                foto: string | string[]
                kategori?: string
                tanggal: string
              }) => ({
                ...r,
                deskripsi: r.deskripsi || '',
                foto: Array.isArray(r.foto) ? r.foto : r.foto ? [r.foto] : [],
              })
            )
          )
        }
      } catch (error) {
        logError(
          'Error fetching galeri',
          error instanceof Error ? error.message : String(error),
          'UI'
        )
      } finally {
        if (active) setLoading(false)
      }
    }
    void fetchGaleri()
    return () => {
      active = false
    }
  }, [hasInitial])

  const closeLightbox = useCallback(() => {
    setSelectedImage(null)
    setCurrentSlide(0)
  }, [])

  const nextSlide = useCallback(() => {
    if (!selectedImage || selectedImage.item.foto.length <= 1) return
    setCurrentSlide((prev) => (prev + 1) % selectedImage.item.foto.length)
  }, [selectedImage])

  const prevSlide = useCallback(() => {
    if (!selectedImage || selectedImage.item.foto.length <= 1) return
    setCurrentSlide(
      (prev) => (prev - 1 + selectedImage.item.foto.length) % selectedImage.item.foto.length
    )
  }, [selectedImage])

  useFocusTrap(lightboxRef, selectedImage !== null, closeLightbox)

  useEffect(() => {
    if (!selectedImage) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') nextSlide()
      else if (e.key === 'ArrowLeft') prevSlide()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [selectedImage, nextSlide, prevSlide])

  const openLightbox = (item: GaleriSectionItem, index: number) => {
    setSelectedImage({ item, index })
    setCurrentSlide(index)
  }

  if (loading) {
    return <LoadingSpinner message="Memuat galeri..." />
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5">
        {galeri.map((item, idx) => {
          const thumb = isSafeUrl(item.foto[0]) ? item.foto[0] : null
          const isLead = idx === 0 && galeri.length >= 3
          const spanClass = isLead
            ? 'md:col-span-7 md:row-span-2'
            : idx <= 2 && galeri.length >= 3
              ? 'md:col-span-5'
              : 'md:col-span-4'
          const aspectClass = isLead
            ? 'aspect-[4/3] md:aspect-auto md:h-full md:min-h-[420px]'
            : 'aspect-[16/10]'

          return (
            <ScrollReveal key={item.id} delayMs={Math.min(idx, 4) * 70} className={spanClass}>
              <button
                type="button"
                className={`relative w-full text-left rounded-2xl overflow-hidden bg-brand-dark group focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 active:scale-[0.99] transition-transform duration-300 ${aspectClass}`}
                onClick={() => openLightbox(item, 0)}
                aria-label={`Lihat galeri: ${item.judul}`}
              >
                {thumb && (
                  <Image
                    src={thumb}
                    alt={item.judul}
                    fill
                    unoptimized={shouldUnoptimizeImage(thumb)}
                    className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                    sizes={
                      isLead ? '(max-width: 768px) 100vw, 58vw' : '(max-width: 768px) 100vw, 40vw'
                    }
                  />
                )}

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-brand-dark/90 via-brand-dark/25 to-transparent opacity-85 group-hover:opacity-95 transition-opacity duration-300"
                />

                {item.foto.length > 1 && (
                  <span className="absolute top-3.5 right-3.5 px-2.5 py-1 rounded-full bg-brand-dark/70 backdrop-blur-sm border border-white/15 text-white font-mono text-[11px] font-semibold">
                    +{item.foto.length - 1} foto
                  </span>
                )}

                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between gap-4">
                  <div className="min-w-0 transform transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5">
                    {item.kategori && (
                      <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-sky-200 mb-1">
                        {item.kategori}
                      </span>
                    )}
                    <span
                      className={`block font-bold text-white leading-snug line-clamp-2 ${
                        isLead ? 'text-lg sm:text-2xl' : 'text-base sm:text-lg'
                      }`}
                    >
                      {item.judul}
                    </span>
                    {item.deskripsi && (
                      <p className="text-white/75 text-xs sm:text-sm line-clamp-1 mt-1">
                        {item.deskripsi}
                      </p>
                    )}
                  </div>

                  <span className="w-9 h-9 rounded-full bg-white/15 border border-white/25 text-white flex items-center justify-center flex-shrink-0 transition-all duration-300 group-hover:bg-white group-hover:text-brand-dark">
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </div>
              </button>
            </ScrollReveal>
          )
        })}
      </div>

      {galeri.length === 0 && (
        <div className="text-center py-10 border-y border-slate-200">
          <p className="text-slate-500 text-sm sm:text-base">Belum ada galeri yang tersedia.</p>
        </div>
      )}

      {selectedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-2 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Galeri foto"
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label="Tutup galeri"
            onClick={closeLightbox}
            className="absolute inset-0 h-full w-full cursor-default"
          />
          <div ref={lightboxRef} className="relative max-w-4xl w-full max-h-[95vh] sm:max-h-[90vh]">
            <button
              type="button"
              onClick={closeLightbox}
              className="absolute top-2 right-2 sm:top-4 sm:right-4 z-10 bg-white/20 text-white rounded-full p-2 hover:bg-white/30 transition-colors focus:outline-none focus:ring-2 focus:ring-white min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Tutup galeri"
            >
              <X className="w-4 h-4 sm:w-6 sm:h-6" aria-hidden="true" />
            </button>

            {selectedImage.item.foto.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prevSlide}
                  className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-10 bg-white/20 text-white rounded-full p-2 hover:bg-white/30 transition-colors focus:outline-none focus:ring-2 focus:ring-white min-h-[44px] min-w-[44px] flex items-center justify-center"
                  aria-label="Foto sebelumnya"
                >
                  <ChevronLeft className="w-4 h-4 sm:w-6 sm:h-6" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-10 bg-white/20 text-white rounded-full p-2 hover:bg-white/30 transition-colors focus:outline-none focus:ring-2 focus:ring-white min-h-[44px] min-w-[44px] flex items-center justify-center"
                  aria-label="Foto selanjutnya"
                >
                  <ChevronRight className="w-4 h-4 sm:w-6 sm:h-6" aria-hidden="true" />
                </button>
              </>
            )}

            {isSafeUrl(selectedImage.item.foto[currentSlide]) && (
              <div className="aspect-video relative rounded-lg overflow-hidden">
                <Image
                  src={selectedImage.item.foto[currentSlide]}
                  alt={selectedImage.item.judul}
                  fill
                  unoptimized={shouldUnoptimizeImage(selectedImage.item.foto[currentSlide])}
                  className="object-contain"
                  sizes="100vw"
                />
              </div>
            )}

            <div className="mt-3 text-center text-white">
              <p className="font-bold text-base sm:text-lg">{selectedImage.item.judul}</p>
              {selectedImage.item.deskripsi && (
                <p className="text-xs sm:text-sm text-white/75 mt-1">
                  {selectedImage.item.deskripsi}
                </p>
              )}
              {selectedImage.item.foto.length > 1 && (
                <p className="text-xs font-mono text-white/60 mt-1.5">
                  {currentSlide + 1} / {selectedImage.item.foto.length}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
