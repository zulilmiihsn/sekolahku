'use client'

import { ArrowRight, Loader2, Search, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

interface SearchResultItem {
  id: string
  type: string
  title: string
  subtitle: string
  href: string
}

const QUICK_LINKS: SearchResultItem[] = [
  {
    id: 'q-ppdb',
    type: 'Layanan',
    title: 'Pendaftaran Siswa Baru (PPDB)',
    subtitle: 'Daftar online & cek status penerimaan',
    href: '/pendaftaran',
  },
  {
    id: 'q-guru',
    type: 'Profil',
    title: 'Struktur Organisasi & Daftar Guru',
    subtitle: 'Bagan pimpinan dan daftar tenaga pendidik',
    href: '/guru',
  },
  {
    id: 'q-dokumen',
    type: 'Informasi',
    title: 'Kalender Agenda & Pusat Dokumen',
    subtitle: 'Jadwal akademik & dokumen resmi sekolah',
    href: '/dokumen',
  },
  {
    id: 'q-faq',
    type: 'Informasi',
    title: 'Tanya Jawab (FAQ)',
    subtitle: 'Pertanyaan umum orang tua & calon siswa',
    href: '/tanya-jawab',
  },
]

interface GlobalSearchModalProps {
  onClose: () => void
}

export default function GlobalSearchModal({ onClose }: GlobalSearchModalProps) {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResultItem[]>(QUICK_LINKS)
  const [loading, setLoading] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    inputRef.current?.focus()
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [onClose])

  useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length < 2) {
      setResults(QUICK_LINKS)
      setActiveIndex(0)
      setLoading(false)
      return
    }

    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/cari?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        })
        if (!res.ok) return
        const json = (await res.json()) as { results?: SearchResultItem[] }
        setResults(Array.isArray(json.results) ? json.results : [])
        setActiveIndex(0)
      } catch {
        // Ignore aborted or transient fetch errors during typing
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }, 200)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  const handleNavigate = (href: string) => {
    onClose()
    router.push(href)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pencarian cepat situs sekolah"
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/50 p-4 pt-16 sm:pt-24"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Tutup pencarian"
        onClick={onClose}
        className="fixed inset-0 cursor-default"
      />

      <div className="relative z-10 w-full max-w-xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200">
          {loading ? (
            <Loader2
              className="w-5 h-5 text-primary animate-spin flex-shrink-0"
              aria-hidden="true"
            />
          ) : (
            <Search className="w-5 h-5 text-slate-400 flex-shrink-0" aria-hidden="true" />
          )}
          <input
            ref={inputRef}
            type="search"
            aria-label="Cari berita, guru, program, fasilitas, agenda, atau FAQ"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown' && results.length > 0) {
                e.preventDefault()
                setActiveIndex((i) => (i + 1) % results.length)
              } else if (e.key === 'ArrowUp' && results.length > 0) {
                e.preventDefault()
                setActiveIndex((i) => (i - 1 + results.length) % results.length)
              } else if (e.key === 'Enter' && results[activeIndex]) {
                e.preventDefault()
                handleNavigate(results[activeIndex].href)
              }
            }}
            placeholder="Cari berita, guru, program, fasilitas, agenda, atau FAQ..."
            className="flex-1 bg-transparent text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela pencarian"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[60dvh] overflow-y-auto p-2">
          <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {query.trim().length < 2
              ? 'Akses Cepat'
              : results.length > 0
                ? `${results.length} Hasil Ditemukan`
                : 'Tidak Ditemukan'}
          </p>

          {results.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-slate-500">
              Tidak ada informasi yang cocok untuk &ldquo;{query.trim()}&rdquo;.
            </div>
          ) : (
            <ul className="space-y-0.5">
              {results.map((item, idx) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => handleNavigate(item.href)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 transition-colors ${
                      idx === activeIndex ? 'bg-primary/10 text-primary' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-600 flex-shrink-0">
                          {item.type}
                        </span>
                        <span className="text-sm font-semibold text-slate-900 truncate">
                          {item.title}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 truncate mt-0.5">{item.subtitle}</p>
                    </div>
                    <ArrowRight
                      className={`w-4 h-4 flex-shrink-0 ${
                        idx === activeIndex ? 'text-primary' : 'text-slate-300'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200/80 flex items-center justify-between text-[11px] text-slate-500">
          <span>Gunakan panah atas/bawah &amp; Enter untuk memilih</span>
          <span>ESC untuk tutup</span>
        </div>
      </div>
    </div>
  )
}
