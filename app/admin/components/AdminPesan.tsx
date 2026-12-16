'use client'

import { CheckCircle2, Eye, Inbox, Search, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { LoadingSpinner } from '../../../components/LoadingSpinner'
import ResponsiveFilterBar from '../../../components/ResponsiveFilterBar'
import { formatDateID } from '../../utils/urlHelpers'
import { adminFetch, adminJsonInit } from '../utils/adminApi'
import { AdminButton, AdminCard } from './KomponenForm'
import { AdminAlert, AdminConfirmModal } from './KomponenUi'

interface PesanRow {
  id: number
  nama: string
  kontak: string
  kategori: 'ppdb' | 'akademik' | 'saran' | 'pengaduan' | 'umum'
  subjek: string
  isi: string
  status: 'baru' | 'dibaca' | 'selesai'
  catatan_admin?: string
  created_at: string
}

const KATEGORI_LABELS: Record<PesanRow['kategori'], string> = {
  ppdb: 'PPDB',
  akademik: 'Akademik',
  saran: 'Saran',
  pengaduan: 'Pengaduan',
  umum: 'Umum',
}

const STATUS_BADGE: Record<PesanRow['status'], string> = {
  baru: 'bg-amber-100 text-amber-800',
  dibaca: 'bg-sky-100 text-sky-800',
  selesai: 'bg-emerald-100 text-emerald-800',
}

export default function AdminPesan() {
  const [items, setItems] = useState<PesanRow[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<'semua' | PesanRow['status']>('semua')
  const [query, setQuery] = useState('')
  const [busyId, setBusyId] = useState<number | null>(null)
  const [confirmTarget, setConfirmTarget] = useState<PesanRow | null>(null)
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const fetchPesan = useCallback(async () => {
    setLoading(true)
    try {
      const data = await adminFetch<PesanRow[]>(
        '/api/pesan',
        undefined,
        'Gagal memuat kotak pesan masuk'
      )
      setItems(Array.isArray(data) ? data : [])
    } catch (error) {
      setAlert({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal memuat kotak pesan masuk',
      })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchPesan()
  }, [fetchPesan])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((item) => {
      const matchStatus = statusFilter === 'semua' || item.status === statusFilter
      const matchQuery =
        !q ||
        item.nama.toLowerCase().includes(q) ||
        item.subjek.toLowerCase().includes(q) ||
        item.isi.toLowerCase().includes(q) ||
        item.kontak.toLowerCase().includes(q)
      return matchStatus && matchQuery
    })
  }, [items, statusFilter, query])

  const counts = useMemo(
    () => ({
      semua: items.length,
      baru: items.filter((i) => i.status === 'baru').length,
      dibaca: items.filter((i) => i.status === 'dibaca').length,
      selesai: items.filter((i) => i.status === 'selesai').length,
    }),
    [items]
  )

  const handleUpdateStatus = async (id: number, status: PesanRow['status']) => {
    setBusyId(id)
    setAlert(null)
    try {
      const updated = await adminFetch<PesanRow>(
        '/api/pesan',
        adminJsonInit('PATCH', { id, status }),
        'Gagal memperbarui status pesan'
      )
      setItems((prev) => prev.map((item) => (item.id === id ? updated : item)))
    } catch (error) {
      setAlert({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal memperbarui status pesan',
      })
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async () => {
    if (!confirmTarget) return
    setBusyId(confirmTarget.id)
    setAlert(null)
    try {
      await adminFetch(
        '/api/pesan',
        adminJsonInit('DELETE', { id: confirmTarget.id }),
        'Gagal menghapus pesan'
      )
      setItems((prev) => prev.filter((item) => item.id !== confirmTarget.id))
      setAlert({ type: 'success', text: 'Pesan berhasil dihapus.' })
      setConfirmTarget(null)
    } catch (error) {
      setAlert({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal menghapus pesan',
      })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      {alert && (
        <AdminAlert type={alert.type} onClose={() => setAlert(null)}>
          {alert.text}
        </AdminAlert>
      )}

      <AdminCard
        title="Kotak Pesan & Pengaduan"
        description="Pesan, pertanyaan PPDB, saran, dan pengaduan yang dikirim orang tua dan pengunjung melalui formulir kontak."
        icon={Inbox}
      >
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <ResponsiveFilterBar
              label="Filter status pesan"
              options={[
                { value: 'semua', label: 'Semua', count: counts.semua },
                { value: 'baru', label: 'Baru', count: counts.baru },
                { value: 'dibaca', label: 'Dibaca', count: counts.dibaca },
                { value: 'selesai', label: 'Selesai', count: counts.selesai },
              ]}
              value={statusFilter}
              onChange={(v) => setStatusFilter(v as 'semua' | PesanRow['status'])}
            />

            <div className="relative w-full sm:max-w-xs">
              <Search
                className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Cari nama, subjek, atau pesan"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari nama, subjek, atau pesan..."
                className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
          </div>

          {loading ? (
            <div className="py-12 flex justify-center">
              <LoadingSpinner />
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-gray-500 border border-dashed border-gray-200 rounded-xl">
              Belum ada pesan yang sesuai dengan filter saat ini.
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((item) => (
                <article
                  key={item.id}
                  className="p-4 sm:p-5 rounded-xl border border-gray-200 bg-gray-50/60 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-primary/10 text-primary">
                          {KATEGORI_LABELS[item.kategori] || item.kategori}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold capitalize ${STATUS_BADGE[item.status]}`}
                        >
                          {item.status}
                        </span>
                        <span className="text-xs text-gray-400">
                          {formatDateID(item.created_at, {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <h3 className="font-bold text-gray-900 mt-1.5">{item.subjek}</h3>
                      <p className="text-xs text-gray-600 mt-0.5">
                        Pengirim: <span className="font-semibold text-gray-800">{item.nama}</span> ·{' '}
                        {item.kontak}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {item.status === 'baru' && (
                        <AdminButton
                          variant="outline"
                          size="sm"
                          icon={Eye}
                          loading={busyId === item.id}
                          onClick={() => void handleUpdateStatus(item.id, 'dibaca')}
                        >
                          Tandai Dibaca
                        </AdminButton>
                      )}
                      {item.status !== 'selesai' && (
                        <AdminButton
                          variant="success"
                          size="sm"
                          icon={CheckCircle2}
                          loading={busyId === item.id}
                          onClick={() => void handleUpdateStatus(item.id, 'selesai')}
                        >
                          Selesai
                        </AdminButton>
                      )}
                      <AdminButton
                        variant="danger"
                        size="sm"
                        icon={Trash2}
                        ariaLabel={`Hapus pesan ${item.subjek}`}
                        title="Hapus pesan"
                        loading={busyId === item.id}
                        onClick={() => setConfirmTarget(item)}
                      />
                    </div>
                  </div>

                  <p className="text-sm text-gray-700 whitespace-pre-line bg-white rounded-lg p-3.5 border border-gray-100 leading-relaxed">
                    {item.isi}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </AdminCard>

      <AdminConfirmModal
        isOpen={Boolean(confirmTarget)}
        title="Hapus Pesan"
        description={`Yakin ingin menghapus pesan "${confirmTarget?.subjek || ''}" dari ${confirmTarget?.nama || ''}?`}
        loading={busyId !== null}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  )
}
