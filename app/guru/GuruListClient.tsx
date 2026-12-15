'use client'

import { Search, Users } from 'lucide-react'
import Image from 'next/image'
import { useMemo, useState } from 'react'

export interface PublicGuruItem {
  id: number
  nama: string
  jabatan: string
  foto?: string
  kategori?: string
}

const CATEGORY_LABELS: Record<string, string> = {
  kepala_sekolah: 'Kepala Sekolah',
  wakil_kepala: 'Wakil Kepala Sekolah',
  guru: 'Tenaga Pendidik (Guru)',
  staff: 'Tenaga Kependidikan (Staff)',
}

const CATEGORY_ORDER = ['kepala_sekolah', 'wakil_kepala', 'guru', 'staff']

function formatCategoryLabel(key: string): string {
  return CATEGORY_LABELS[key] || key.replace(/_/g, ' ')
}

function isSafeImage(url?: string): url is string {
  if (!url) return false
  const t = url.trim()
  return t.startsWith('/') || t.startsWith('https://') || t.startsWith('http://')
}

export default function GuruListClient({ initialGuru }: { initialGuru: PublicGuruItem[] }) {
  const [query, setQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('semua')

  const categories = useMemo(() => {
    const counts = new Map<string, number>()
    for (const item of initialGuru) {
      const key = item.kategori || 'guru'
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
    const orderedKeys = Array.from(counts.keys()).sort((a, b) => {
      const ia = CATEGORY_ORDER.indexOf(a)
      const ib = CATEGORY_ORDER.indexOf(b)
      if (ia !== -1 && ib !== -1) return ia - ib
      if (ia !== -1) return -1
      if (ib !== -1) return 1
      return a.localeCompare(b)
    })
    return orderedKeys.map((key) => ({
      key,
      label: formatCategoryLabel(key),
      count: counts.get(key) ?? 0,
    }))
  }, [initialGuru])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return initialGuru.filter((item) => {
      const key = item.kategori || 'guru'
      const catMatch = selectedCategory === 'semua' || key === selectedCategory
      const textMatch =
        !q || item.nama.toLowerCase().includes(q) || item.jabatan.toLowerCase().includes(q)
      return catMatch && textMatch
    })
  }, [initialGuru, query, selectedCategory])

  const grouped = useMemo(() => {
    const map = new Map<string, PublicGuruItem[]>()
    for (const item of filtered) {
      const key = item.kategori || 'guru'
      const list = map.get(key) ?? []
      list.push(item)
      map.set(key, list)
    }
    return Array.from(map.entries()).sort(([a], [b]) => {
      const ia = CATEGORY_ORDER.indexOf(a)
      const ib = CATEGORY_ORDER.indexOf(b)
      if (ia !== -1 && ib !== -1) return ia - ib
      if (ia !== -1) return -1
      if (ib !== -1) return 1
      return a.localeCompare(b)
    })
  }, [filtered])

  if (initialGuru.length === 0) {
    return (
      <div className="text-center py-14 bg-white rounded-2xl border border-slate-200/80 shadow-sm">
        <Users
          className="w-10 h-10 text-slate-300 mx-auto mb-3"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <h3 className="text-lg font-semibold text-slate-900 mb-1">
          Belum ada data guru &amp; staff
        </h3>
        <p className="text-slate-500 text-sm">
          Data tenaga pendidik akan tampil di sini setelah ditambahkan melalui portal admin.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Search & Category Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="w-full md:max-w-sm relative">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Cari nama guru atau mata pelajaran"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama atau jabatan/mapel..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 shadow-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none text-sm text-slate-900"
          />
        </div>

        {categories.length > 1 && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('semua')}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-colors ${
                selectedCategory === 'semua'
                  ? 'bg-primary text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-primary/40 hover:text-primary'
              }`}
            >
              Semua ({initialGuru.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => setSelectedCategory(cat.key)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-colors ${
                  selectedCategory === cat.key
                    ? 'bg-primary text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-primary/40 hover:text-primary'
                }`}
              >
                {cat.label} ({cat.count})
              </button>
            ))}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
          <p className="text-slate-600 text-sm">
            Tidak ada guru atau staff yang cocok dengan kata kunci &ldquo;{query}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setSelectedCategory('semua')
            }}
            className="inline-flex items-center px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-primary hover:bg-primary/5 transition-colors"
          >
            Reset Pencarian
          </button>
        </div>
      ) : (
        <div className="space-y-12">
          {grouped.map(([key, members]) => (
            <div key={key}>
              <div className="flex items-baseline justify-between gap-2 mb-5">
                <h3 className="text-xl font-bold text-slate-900">{formatCategoryLabel(key)}</h3>
                <span className="text-xs font-medium text-slate-500">{members.length} orang</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {members.map((item) => {
                  const safePhoto = isSafeImage(item.foto) ? item.foto : null
                  const isUnoptimized = safePhoto
                    ? !safePhoto.startsWith('/') && !safePhoto.includes('.supabase.co')
                    : false
                  return (
                    <div
                      key={item.id}
                      className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6 flex flex-col items-center text-center hover:border-primary/40 transition-colors"
                    >
                      <div className="relative w-24 h-24 rounded-full overflow-hidden bg-primary/10 flex items-center justify-center mb-4">
                        {safePhoto ? (
                          <Image
                            src={safePhoto}
                            alt={item.nama}
                            fill
                            unoptimized={isUnoptimized}
                            sizes="96px"
                            className="object-cover"
                          />
                        ) : (
                          <Users
                            className="w-10 h-10 text-primary"
                            strokeWidth={1.6}
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <h4 className="font-bold text-slate-900 text-base leading-snug">
                        {item.nama}
                      </h4>
                      <p className="text-sm text-slate-600 mt-1">{item.jabatan}</p>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
