'use client'

import { BookOpen, Building2, GraduationCap, Newspaper, UploadCloud, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { SkeletonLoader } from '../../../components/LoadingSpinner'
import { adminFetch } from '../utils/adminApi'
import { AdminAlert } from './KomponenUi'

interface OverviewStats {
  pendaftarTotal: number
  pendaftarPending: number
  berita: number
  guru: number
  fasilitas: number
  program: number
  galeri: number
}

interface AdminOverviewProps {
  onNavigate: (tab: string) => void
}

export default function AdminOverview({ onNavigate }: AdminOverviewProps) {
  const [stats, setStats] = useState<OverviewStats | null>(null)
  const [warning, setWarning] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    const load = async () => {
      const results = await Promise.allSettled([
        adminFetch<Array<{ status?: string }>>('/api/pendaftaran?limit=100'),
        adminFetch<{ data?: unknown[]; pagination?: { total?: number } }>('/api/berita?limit=1'),
        adminFetch<unknown[]>('/api/guru'),
        adminFetch<unknown[]>('/api/fasilitas'),
        adminFetch<unknown[]>('/api/program?all=1'),
        adminFetch<{ data?: unknown[]; pagination?: { total?: number } }>('/api/galeri?limit=1'),
      ])

      if (!active) return

      const failed = results.filter((r) => r.status === 'rejected').length
      if (failed > 0) {
        setWarning(
          'Sebagian data statistik gagal dimuat (database mungkin sedang tidak terjangkau).'
        )
      }

      const pendaftar =
        results[0].status === 'fulfilled' && Array.isArray(results[0].value) ? results[0].value : []
      const beritaRes = results[1].status === 'fulfilled' ? results[1].value : null
      const guru =
        results[2].status === 'fulfilled' && Array.isArray(results[2].value) ? results[2].value : []
      const fasilitas =
        results[3].status === 'fulfilled' && Array.isArray(results[3].value) ? results[3].value : []
      const program =
        results[4].status === 'fulfilled' && Array.isArray(results[4].value) ? results[4].value : []
      const galeriRes = results[5].status === 'fulfilled' ? results[5].value : null

      setStats({
        pendaftarTotal: pendaftar.length,
        pendaftarPending: pendaftar.filter((p) => p.status === 'pending').length,
        berita: beritaRes?.pagination?.total ?? beritaRes?.data?.length ?? 0,
        guru: guru.length,
        fasilitas: fasilitas.length,
        program: program.length,
        galeri: galeriRes?.pagination?.total ?? galeriRes?.data?.length ?? 0,
      })
      setLoading(false)
    }
    void load()
    return () => {
      active = false
    }
  }, [])

  const cards = [
    {
      key: 'pendaftaran',
      label: 'Pendaftar PPDB',
      value: stats?.pendaftarTotal ?? 0,
      sub: `${stats?.pendaftarPending ?? 0} menunggu verifikasi`,
      icon: GraduationCap,
    },
    {
      key: 'berita',
      label: 'Berita Publik',
      value: stats?.berita ?? 0,
      sub: 'Artikel terbit',
      icon: Newspaper,
    },
    {
      key: 'guru',
      label: 'Guru & Staff',
      value: stats?.guru ?? 0,
      sub: 'Tenaga pendidik',
      icon: Users,
    },
    {
      key: 'fasilitas',
      label: 'Fasilitas',
      value: stats?.fasilitas ?? 0,
      sub: 'Sarana sekolah',
      icon: Building2,
    },
    {
      key: 'program',
      label: 'Program Unggulan',
      value: stats?.program ?? 0,
      sub: 'Program terdaftar',
      icon: BookOpen,
    },
    {
      key: 'galeri',
      label: 'Galeri Kegiatan',
      value: stats?.galeri ?? 0,
      sub: 'Album & foto',
      icon: UploadCloud,
    },
  ]

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-bold text-primary">Ringkasan Website Sekolah</h2>
        <p className="text-sm text-gray-600 mt-1">
          Pantau statistik konten dan pendaftar PPDB secara langsung dari satu panel.
        </p>
      </div>

      {warning && (
        <AdminAlert type="warning" onClose={() => setWarning('')}>
          {warning}
        </AdminAlert>
      )}

      {loading ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <SkeletonLoader lines={4} />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map((card) => (
            <button
              key={card.key}
              type="button"
              onClick={() => onNavigate(card.key)}
              className="text-left bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md hover:border-primary/30 active:scale-[0.99] transition-all"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-gray-600">{card.label}</span>
                <div className="p-2 rounded-lg bg-primary/10 text-primary">
                  <card.icon className="w-5 h-5" aria-hidden="true" />
                </div>
              </div>
              <div className="text-3xl font-extrabold text-gray-900">{card.value}</div>
              <p className="text-xs text-gray-500 mt-1">{card.sub}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
