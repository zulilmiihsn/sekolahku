'use client'

import { Calendar, Camera, Search } from 'lucide-react'
import Image from 'next/image'
import { useMemo, useState } from 'react'
import ResponsiveFilterBar from '../../components/ResponsiveFilterBar'
import { formatDateID, isSafeUrl, shouldUnoptimizeImage } from '../utils/urlHelpers'

export interface PublicGaleriItem {
  id: number
  judul: string
  deskripsi: string
  foto: string
  tanggal: string
  kategori?: string
}

const PAGE_SIZE = 9

export default function GaleriListClient({ initialGaleri }: { initialGaleri: PublicGaleriItem[] }) {
  const [query, setQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('semua')
  const [page, setPage] = useState(1)

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(initialGaleri.map((g) => g.kategori).filter((k): k is string => Boolean(k)))
    )
    return ['semua', ...unique]
  }, [initialGaleri])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return initialGaleri.filter((item) => {
      const catMatch = selectedCategory === 'semua' || item.kategori === selectedCategory
      const textMatch =
        !q || item.judul.toLowerCase().includes(q) || item.deskripsi.toLowerCase().includes(q)
      return catMatch && textMatch
    })
  }, [initialGaleri, query, selectedCategory])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <div className="w-full max-w-md relative">
          <Search
            className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Cari dokumentasi galeri"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(1)
            }}
            placeholder="Cari kegiatan galeri..."
            className="w-full pl-11 pr-4 py-3 rounded-xl bg-white border border-gray-200 shadow-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none text-sm"
          />
        </div>

        {categories.length > 1 && (
          <ResponsiveFilterBar
            label="Filter kategori galeri"
            align="center"
            options={categories.map((cat) => ({
              value: cat,
              label: cat === 'semua' ? 'Semua Galeri' : cat,
            }))}
            value={selectedCategory}
            onChange={(cat) => {
              setSelectedCategory(cat)
              setPage(1)
            }}
            className="w-full sm:w-auto"
          />
        )}
      </div>

      {visible.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visible.map((item) => {
              const safeImg = isSafeUrl(item.foto) ? item.foto : null
              return (
                <div
                  key={item.id}
                  className="bg-white/80 backdrop-blur-md rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-lg transition-all"
                >
                  <div className="aspect-video relative overflow-hidden bg-gray-100">
                    {safeImg ? (
                      <Image
                        src={safeImg}
                        alt={item.judul}
                        fill
                        unoptimized={shouldUnoptimizeImage(safeImg)}
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Camera className="w-10 h-10 text-gray-300" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2 text-xs text-gray-500 mb-2">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                        {item.tanggal ? formatDateID(item.tanggal) : '-'}
                      </span>
                      {item.kategori && (
                        <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary capitalize">
                          {item.kategori}
                        </span>
                      )}
                    </div>
                    <h2 className="font-bold text-primary text-base line-clamp-1 mb-1">
                      {item.judul}
                    </h2>
                    <p className="text-sm text-text/70 line-clamp-2">{item.deskripsi}</p>
                  </div>
                </div>
              )
            })}
          </div>

          {totalPages > 1 && (
            <nav aria-label="Pagination galeri" className="flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-4 py-2 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40"
              >
                Sebelumnya
              </button>
              <span className="text-sm text-gray-600 px-3">
                Halaman {safePage} dari {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-4 py-2 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40"
              >
                Selanjutnya
              </button>
            </nav>
          )}
        </>
      ) : (
        <div className="text-center py-16">
          <Camera
            className="w-10 h-10 text-slate-300 mx-auto mb-4"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <h2 className="text-xl font-semibold text-primary mb-2">
            {query.trim() ? 'Dokumentasi tidak ditemukan' : 'Belum ada galeri'}
          </h2>
          <p className="text-text/60 text-sm">Foto kegiatan sekolah akan ditampilkan di sini.</p>
        </div>
      )}
    </div>
  )
}
