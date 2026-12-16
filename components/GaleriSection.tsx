'use client'

import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import { logError } from '../app/utils/logger'
import { isSafeUrl, shouldUnoptimizeImage } from '../app/utils/urlHelpers'
import { useFocusTrap } from '../app/utils/useFocusTrap'
import { LoadingSpinner } from './LoadingSpinner'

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

/** Interactive gallery grid with accessible keyboard-navigable lightbox modal. */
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
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {galeri.map((item) => {
          const thumb = isSafeUrl(item.foto[0]) ? item.foto[0] : null
          return (
            <button
              key={item.id}
              type="button"
              className="text-left bg-white/80 rounded-xl sm:rounded-2xl shadow-lg overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-200 cursor-pointer group"
              onClick={() => openLightbox(item, 0)}
              aria-label={`Lihat galeri: ${item.judul}`}
            >
              {thumb && (
                <div className="aspect-video relative">
                  <Image
                    src={thumb}
                    alt={item.judul}
                    fill
                    unoptimized={shouldUnoptimizeImage(thumb)}
                    className="object-cover"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  {item.foto.length > 1 && (
                    <div className="absolute top-2 right-2 bg-black/50 text-white px-2 py-1 rounded text-xs font-medium">
                      +{item.foto.length - 1}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="bg-white/90 rounded-full p-2">
                        <ChevronRight
                          className="w-4 h-4 sm:w-6 sm:h-6 text-primary"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
              <div className="p-3 sm:p-4">
                <span className="block font-semibold text-sm sm:text-base text-primary mb-2 line-clamp-2">
                  {item.judul}
                </span>
                <p className="text-gray-600 text-xs sm:text-sm line-clamp-2">{item.deskripsi}</p>
              </div>
            </button>
          )
        })}
      </div>

      {galeri.length === 0 && (
        <div className="text-center py-6 sm:py-8">
          <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
            <ChevronRight className="w-6 h-6 sm:w-8 sm:h-8 text-gray-400" aria-hidden="true" />
          </div>
          <p className="text-gray-500 text-sm sm:text-base">Belum ada galeri yang tersedia.</p>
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

            <div className="mt-3 sm:mt-4 text-center text-white px-2">
              <h3 className="text-lg sm:text-xl font-bold mb-1 sm:mb-2 line-clamp-2">
                {selectedImage.item.judul}
              </h3>
              <p className="text-gray-300 text-sm sm:text-base line-clamp-2">
                {selectedImage.item.deskripsi}
              </p>
              {selectedImage.item.foto.length > 1 && (
                <p className="text-xs sm:text-sm text-gray-400 mt-1 sm:mt-2">
                  {currentSlide + 1} dari {selectedImage.item.foto.length}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
