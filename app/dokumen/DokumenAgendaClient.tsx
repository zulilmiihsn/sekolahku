'use client'

import { ArrowRight, Calendar, ExternalLink, FileDown, Search } from 'lucide-react'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import type { AgendaItem, DokumenPublikItem } from '../utils/defaults'

interface DokumenAgendaClientProps {
  agenda: AgendaItem[]
  dokumen: DokumenPublikItem[]
}

function sanitizeHref(raw: string): string {
  const t = raw.trim()
  if (t.startsWith('/') || t.startsWith('https://') || t.startsWith('http://')) {
    return t
  }
  return '/'
}

function DokumenCard({ doc, isExternal }: { doc: DokumenPublikItem; isExternal: boolean }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:border-primary/40 transition-colors flex items-center justify-between gap-4 group">
      <div className="flex items-start gap-3.5 min-w-0">
        <FileDown
          className="w-5 h-5 text-primary mt-0.5 flex-shrink-0 group-hover:text-accent transition-colors"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <div className="min-w-0">
          <h3 className="text-base font-bold text-slate-900 group-hover:text-primary transition-colors">
            {doc.judul}
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            {doc.kategori}
            {doc.ukuran ? ` · ${doc.ukuran}` : ''}
          </p>
        </div>
      </div>
      <span className="text-slate-400 group-hover:text-primary flex-shrink-0 transition-colors">
        {isExternal ? (
          <ExternalLink className="w-4 h-4" aria-hidden="true" />
        ) : (
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        )}
      </span>
    </div>
  )
}

export default function DokumenAgendaClient({ agenda, dokumen }: DokumenAgendaClientProps) {
  const [agendaQuery, setAgendaQuery] = useState('')
  const [agendaCategory, setAgendaCategory] = useState('semua')
  const [docQuery, setDocQuery] = useState('')
  const [docCategory, setDocCategory] = useState('semua')

  const agendaCategories = useMemo(() => {
    const unique = Array.from(new Set(agenda.map((a) => a.kategori).filter(Boolean)))
    return ['semua', ...unique]
  }, [agenda])

  const docCategories = useMemo(() => {
    const unique = Array.from(new Set(dokumen.map((d) => d.kategori).filter(Boolean)))
    return ['semua', ...unique]
  }, [dokumen])

  const filteredAgenda = useMemo(() => {
    const q = agendaQuery.trim().toLowerCase()
    return agenda.filter((item) => {
      const catMatch = agendaCategory === 'semua' || item.kategori === agendaCategory
      const textMatch =
        !q ||
        item.judul.toLowerCase().includes(q) ||
        item.tanggal.toLowerCase().includes(q) ||
        (item.keterangan || '').toLowerCase().includes(q)
      return catMatch && textMatch
    })
  }, [agenda, agendaQuery, agendaCategory])

  const filteredDocs = useMemo(() => {
    const q = docQuery.trim().toLowerCase()
    return dokumen.filter((doc) => {
      const catMatch = docCategory === 'semua' || doc.kategori === docCategory
      const textMatch =
        !q || doc.judul.toLowerCase().includes(q) || doc.kategori.toLowerCase().includes(q)
      return catMatch && textMatch
    })
  }, [dokumen, docQuery, docCategory])

  return (
    <div className="space-y-16">
      {/* Agenda & Kalender Akademik */}
      <section id="agenda" aria-labelledby="arsip-agenda-heading" className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="w-1 h-7 rounded-full bg-primary flex-shrink-0" aria-hidden="true" />
            <div>
              <h2
                id="arsip-agenda-heading"
                className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight"
              >
                Kalender &amp; Agenda Akademik
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Jadwal kegiatan sekolah, penerimaan peserta didik baru, dan evaluasi semester.
              </p>
            </div>
          </div>

          <div className="w-full md:max-w-xs relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Cari agenda akademik"
              value={agendaQuery}
              onChange={(e) => setAgendaQuery(e.target.value)}
              placeholder="Cari agenda atau bulan..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
            />
          </div>
        </div>

        {agendaCategories.length > 2 && (
          <div className="flex flex-wrap gap-2">
            {agendaCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setAgendaCategory(cat)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold capitalize transition-colors ${
                  agendaCategory === cat
                    ? 'bg-primary text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-primary/40 hover:text-primary'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {filteredAgenda.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center text-sm text-slate-500">
            Tidak ada agenda yang sesuai dengan filter saat ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredAgenda.map((item) => (
              <article
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm flex flex-col justify-between gap-4 hover:border-primary/40 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                      <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                      {item.tanggal}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-semibold">
                      {item.kategori}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 leading-snug">{item.judul}</h3>
                  {item.keterangan && (
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.keterangan}</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Pusat Unduhan Dokumen Resmi */}
      <section id="dokumen" aria-labelledby="arsip-dokumen-heading" className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="w-1 h-7 rounded-full bg-primary flex-shrink-0" aria-hidden="true" />
            <div>
              <h2
                id="arsip-dokumen-heading"
                className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight"
              >
                Pusat Unduhan Dokumen Resmi
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Brosur PPDB, kalender pendidikan, tata tertib siswa, dan dokumen publik sekolah.
              </p>
            </div>
          </div>

          <div className="w-full md:max-w-xs relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Cari dokumen resmi"
              value={docQuery}
              onChange={(e) => setDocQuery(e.target.value)}
              placeholder="Cari dokumen atau brosur..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
            />
          </div>
        </div>

        {docCategories.length > 2 && (
          <div className="flex flex-wrap gap-2">
            {docCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setDocCategory(cat)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold capitalize transition-colors ${
                  docCategory === cat
                    ? 'bg-primary text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-primary/40 hover:text-primary'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {filteredDocs.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center text-sm text-slate-500">
            Tidak ada dokumen yang sesuai dengan filter saat ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredDocs.map((doc) => {
              const href = sanitizeHref(doc.url)
              const isExternal = href.startsWith('http://') || href.startsWith('https://')

              return isExternal ? (
                <a key={doc.id} href={href} target="_blank" rel="noopener noreferrer">
                  <DokumenCard doc={doc} isExternal />
                </a>
              ) : (
                <Link key={doc.id} href={href}>
                  <DokumenCard doc={doc} isExternal={false} />
                </Link>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
