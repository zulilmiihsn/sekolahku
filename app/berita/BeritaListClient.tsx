'use client'

import { ArrowRight, Calendar, Newspaper, Search } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useMemo, useState } from 'react'

export interface PublicBeritaItem {
  id: number
  judul: string
  deskripsi: string
  gambar?: string
  tanggal: string
}

const PAGE_SIZE = 9

export default function BeritaListClient({ initialBerita }: { initialBerita: PublicBeritaItem[] }) {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return initialBerita
    return initialBerita.filter(
      (b) => b.judul.toLowerCase().includes(q) || b.deskripsi.toLowerCase().includes(q)
    )
  }, [initialBerita, query])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  return (
    <div className="space-y-8">
      <div className="max-w-md mx-auto relative">
        <Search
          className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          aria-label="Cari berita sekolah"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setPage(1)
          }}
          placeholder="Cari judul atau topik berita..."
          className="w-full pl-11 pr-4 py-3 rounded-xl bg-white border border-gray-200 shadow-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none text-sm"
        />
      </div>

      {visible.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visible.map((item) => (
              <article
                key={item.id}
                className="bg-white/80 backdrop-blur-md rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col"
              >
                {item.gambar && (
                  <div className="aspect-video relative overflow-hidden">
                    <Image
                      src={item.gambar}
                      alt={item.judul}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    <time dateTime={item.tanggal}>
                      {new Date(item.tanggal).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </time>
                  </div>
                  <h2 className="font-bold text-lg text-primary mb-2 line-clamp-2">{item.judul}</h2>
                  <p className="text-text/70 text-sm line-clamp-3 mb-4 flex-1">{item.deskripsi}</p>
                  <Link
                    href={`/berita/${item.id}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-accent transition-colors"
                  >
                    Baca Selengkapnya
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {totalPages > 1 && (
            <nav aria-label="Pagination berita" className="flex items-center justify-center gap-2">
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
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Newspaper className="w-8 h-8 text-primary/60" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-semibold text-primary mb-2">
            {query.trim() ? 'Berita tidak ditemukan' : 'Belum ada berita'}
          </h2>
          <p className="text-text/60 text-sm">
            {query.trim()
              ? 'Coba kata kunci pencarian lain.'
              : 'Berita dan pengumuman akan ditampilkan di sini.'}
          </p>
        </div>
      )}
    </div>
  )
}
