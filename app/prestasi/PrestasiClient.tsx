'use client'

import { Award, Calendar, ChevronLeft, ChevronRight, Trophy, X } from 'lucide-react'
import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import AnimasiSection from '../../components/AnimasiSection'
import { formatDateID, isSafeUrl, shouldUnoptimizeImage } from '../utils/urlHelpers'
import { useFocusTrap } from '../utils/useFocusTrap'

export interface PrestasiItem {
  id: number
  judul: string
  deskripsi: string
  gambar?: string
  tanggal: string
  kategori: string
  tingkat: string
  pencapaian?: string
}

const TINGKAT_COLORS: Record<string, string> = {
  nasional: 'bg-yellow-100 text-yellow-800',
  provinsi: 'bg-blue-100 text-blue-800',
  kabupaten: 'bg-green-100 text-green-800',
  sekolah: 'bg-gray-100 text-gray-800',
}

function getTingkatColor(tingkat: string) {
  return TINGKAT_COLORS[tingkat.toLowerCase()] || 'bg-primary/10 text-primary'
}

function KategoriIcon({ kategori }: { kategori: string }) {
  return kategori.toLowerCase() === 'non-akademik' ? (
    <Award className="w-5 h-5" aria-hidden="true" />
  ) : (
    <Trophy className="w-5 h-5" aria-hidden="true" />
  )
}

export default function PrestasiClient({ prestasi }: { prestasi: PrestasiItem[] }) {
  const [currentIndex, setCurrentIndex] = useState<number | null>(null)
  const modalRef = useRef<HTMLDivElement>(null)

  const selectedPrestasi = currentIndex !== null ? (prestasi[currentIndex] ?? null) : null

  const closeModal = useCallback(() => setCurrentIndex(null), [])

  const nextPrestasi = useCallback(() => {
    setCurrentIndex((prev) => (prev === null ? null : (prev + 1) % prestasi.length))
  }, [prestasi.length])

  const prevPrestasi = useCallback(() => {
    setCurrentIndex((prev) => (prev === null ? null : prev === 0 ? prestasi.length - 1 : prev - 1))
  }, [prestasi.length])

  useFocusTrap(modalRef, currentIndex !== null, closeModal)

  useEffect(() => {
    if (currentIndex === null) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' && prestasi.length > 1) nextPrestasi()
      else if (e.key === 'ArrowLeft' && prestasi.length > 1) prevPrestasi()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [currentIndex, nextPrestasi, prevPrestasi, prestasi.length])

  if (prestasi.length === 0) {
    return (
      <AnimasiSection>
        <div className="text-center py-16">
          <Trophy
            className="w-10 h-10 text-slate-300 mx-auto mb-4"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <h2 className="text-xl font-semibold text-primary mb-2">Belum ada prestasi</h2>
          <p className="text-text/60">Prestasi akan ditampilkan di sini</p>
        </div>
      </AnimasiSection>
    )
  }

  return (
    <>
      <AnimasiSection>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {prestasi.map((item, index) => {
            const safeImg = isSafeUrl(item.gambar) ? item.gambar : null
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setCurrentIndex(index)}
                className="text-left bg-white/70 backdrop-blur-md rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-white/40 group"
              >
                <div className="aspect-video relative overflow-hidden">
                  {safeImg ? (
                    <Image
                      src={safeImg}
                      alt={item.judul}
                      fill
                      unoptimized={shouldUnoptimizeImage(safeImg)}
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                      <Trophy className="w-12 h-12 text-primary/60" aria-hidden="true" />
                    </div>
                  )}
                  <div className="absolute top-4 right-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${getTingkatColor(item.tingkat)}`}
                    >
                      {item.tingkat}
                    </span>
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <KategoriIcon kategori={item.kategori} />
                    <span className="text-sm text-text/60 capitalize">{item.kategori}</span>
                  </div>
                  <span className="block font-bold text-lg text-primary mb-2 line-clamp-2 group-hover:text-accent transition-colors">
                    {item.judul}
                  </span>
                  <p className="text-text/70 text-sm line-clamp-3 mb-4">{item.deskripsi}</p>
                  <div className="flex items-center gap-2 text-xs text-text/50">
                    <Calendar className="w-4 h-4" aria-hidden="true" />
                    <span>{formatDateID(item.tanggal)}</span>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </AnimasiSection>

      {selectedPrestasi && currentIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={selectedPrestasi.judul}
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label="Tutup detail prestasi"
            onClick={closeModal}
            className="absolute inset-0 h-full w-full cursor-default"
          />
          <div
            ref={modalRef}
            className="relative bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl"
          >
            <div className="flex flex-col md:flex-row">
              <div className="flex-1 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <KategoriIcon kategori={selectedPrestasi.kategori} />
                    <span className="text-sm text-text/60 capitalize">
                      {selectedPrestasi.kategori}
                    </span>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getTingkatColor(selectedPrestasi.tingkat)}`}
                    >
                      {selectedPrestasi.tingkat}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={closeModal}
                    aria-label="Tutup detail prestasi"
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5" aria-hidden="true" />
                  </button>
                </div>

                <h2 className="text-2xl font-bold text-primary mb-4">{selectedPrestasi.judul}</h2>
                <p className="text-text/70 mb-6">{selectedPrestasi.deskripsi}</p>

                <div className="flex items-center gap-2 text-sm text-text/50">
                  <Calendar className="w-4 h-4" aria-hidden="true" />
                  <span>{formatDateID(selectedPrestasi.tanggal)}</span>
                </div>
              </div>

              {isSafeUrl(selectedPrestasi.gambar) && (
                <div className="w-full md:w-80 h-64 md:h-80 relative flex-shrink-0">
                  <Image
                    src={selectedPrestasi.gambar}
                    alt={selectedPrestasi.judul}
                    fill
                    unoptimized={shouldUnoptimizeImage(selectedPrestasi.gambar)}
                    sizes="(max-width: 768px) 100vw, 320px"
                    className="object-cover"
                  />
                </div>
              )}
            </div>

            {prestasi.length > 1 && (
              <div className="flex items-center justify-between p-4 border-t">
                <button
                  type="button"
                  onClick={prevPrestasi}
                  className="flex items-center gap-2 px-4 py-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Sebelumnya
                </button>
                <span className="text-sm text-text/60">
                  {currentIndex + 1} dari {prestasi.length}
                </span>
                <button
                  type="button"
                  onClick={nextPrestasi}
                  className="flex items-center gap-2 px-4 py-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                >
                  Selanjutnya
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
