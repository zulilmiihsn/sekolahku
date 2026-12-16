'use client'

import { Download, GraduationCap, Search, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { LoadingSpinner } from '../../../components/LoadingSpinner'
import { logError } from '../../utils/logger'
import {
  formatRegistrationCode,
  PENDAFTARAN_STATUSES,
  type PendaftaranStatus,
  sanitizeCsvCell,
} from '../../utils/pendaftaranHelpers'
import { adminFetch, adminJsonInit } from '../utils/adminApi'
import { AdminButton, AdminCard } from './KomponenForm'
import { AdminAlert, AdminConfirmModal } from './KomponenUi'

interface Pendaftar {
  id: number
  kode_pendaftaran?: string
  nama_lengkap: string
  email: string
  telepon: string
  alamat: string
  tanggal_lahir: string
  asal_sekolah?: string
  nama_orang_tua: string
  telepon_orang_tua: string
  pekerjaan_orang_tua?: string
  alamat_orang_tua?: string
  status: PendaftaranStatus
  created_at: string
}

const STATUS_BADGE: Record<PendaftaranStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  diproses: 'bg-blue-100 text-blue-800',
  diterima: 'bg-green-100 text-green-800',
  ditolak: 'bg-red-100 text-red-800',
}

export default function AdminPendaftaran() {
  const [items, setItems] = useState<Pendaftar[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState<string>('semua')
  const [searchQuery, setSearchQuery] = useState('')
  const [updatingId, setUpdatingId] = useState<number | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [confirmTarget, setConfirmTarget] = useState<{ id: number; nama: string } | null>(null)
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const fetchPendaftar = useCallback(async () => {
    try {
      const data = await adminFetch<Pendaftar[]>(
        '/api/pendaftaran?limit=100',
        undefined,
        'Gagal memuat data pendaftaran'
      )
      setItems(Array.isArray(data) ? data : [])
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Gagal memuat data pendaftaran'
      logError('Error fetching pendaftaran', msg, 'ADMIN')
      setAlert({ type: 'error', text: msg })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchPendaftar()
  }, [fetchPendaftar])

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return items.filter((item) => {
      const matchStatus = filterStatus === 'semua' || item.status === filterStatus
      if (!matchStatus) return false
      if (!q) return true
      const kode = (
        item.kode_pendaftaran || formatRegistrationCode(item.id, item.created_at)
      ).toLowerCase()
      return (
        kode.includes(q) ||
        item.nama_lengkap.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        (item.asal_sekolah || '').toLowerCase().includes(q) ||
        item.nama_orang_tua.toLowerCase().includes(q)
      )
    })
  }, [items, filterStatus, searchQuery])

  const handleStatusChange = async (id: number, status: PendaftaranStatus) => {
    setUpdatingId(id)
    setAlert(null)
    try {
      await adminFetch(
        '/api/pendaftaran',
        adminJsonInit('PATCH', { id, status }),
        'Gagal memperbarui status pendaftaran'
      )
      setItems((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)))
      setAlert({ type: 'success', text: `Status berhasil diubah menjadi "${status}".` })
    } catch (error) {
      setAlert({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal memperbarui status',
      })
    } finally {
      setUpdatingId(null)
    }
  }

  const handleDelete = async () => {
    if (!confirmTarget) return
    setDeleteLoading(true)
    try {
      await adminFetch(
        `/api/pendaftaran?id=${encodeURIComponent(String(confirmTarget.id))}`,
        { method: 'DELETE' },
        'Gagal menghapus pendaftaran'
      )
      setItems((prev) => prev.filter((item) => item.id !== confirmTarget.id))
      setAlert({ type: 'success', text: 'Data pendaftaran berhasil dihapus.' })
      setConfirmTarget(null)
    } catch (error) {
      setAlert({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal menghapus pendaftaran',
      })
    } finally {
      setDeleteLoading(false)
    }
  }

  const handleExportCsv = () => {
    const headers = [
      'Kode',
      'Nama Lengkap',
      'Email',
      'Telepon',
      'Tanggal Lahir',
      'Asal Sekolah',
      'Nama Orang Tua',
      'Telepon Orang Tua',
      'Status',
      'Tanggal Daftar',
    ]
    const rows = filtered.map((item) => [
      item.kode_pendaftaran || formatRegistrationCode(item.id, item.created_at),
      item.nama_lengkap,
      item.email,
      item.telepon,
      item.tanggal_lahir,
      item.asal_sekolah || '',
      item.nama_orang_tua,
      item.telepon_orang_tua,
      item.status,
      item.created_at,
    ])
    const csv = [headers, ...rows].map((row) => row.map(sanitizeCsvCell).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `pendaftaran-ppdb-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <AdminCard
        title="Kelola Pendaftaran (PPDB)"
        description="Tinjau calon siswa baru, ubah status, dan ekspor data"
        icon={GraduationCap}
      >
        <LoadingSpinner message="Memuat data pendaftar..." />
      </AdminCard>
    )
  }

  return (
    <div className="space-y-6">
      {alert && (
        <AdminAlert type={alert.type} onClose={() => setAlert(null)}>
          {alert.text}
        </AdminAlert>
      )}

      <AdminCard
        title="Kelola Pendaftaran (PPDB)"
        description="Tinjau calon siswa baru, perbarui status penerimaan, atau ekspor CSV"
        icon={GraduationCap}
      >
        <div className="flex flex-col gap-3 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative w-full sm:max-w-xs">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Cari calon siswa PPDB"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama, kode, atau asal sekolah..."
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            <AdminButton
              size="sm"
              variant="outline"
              icon={Download}
              onClick={handleExportCsv}
              disabled={filtered.length === 0}
              className="w-full sm:w-auto"
            >
              Export CSV ({filtered.length})
            </AdminButton>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {['semua', ...PENDAFTARAN_STATUSES].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setFilterStatus(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                  filterStatus === status
                    ? 'bg-primary text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="text-center text-gray-500 py-8">Belum ada data pendaftar.</p>
        ) : (
          <div className="space-y-4">
            {filtered.map((item) => {
              const kode = item.kode_pendaftaran || formatRegistrationCode(item.id, item.created_at)
              return (
                <div
                  key={item.id}
                  className="border border-gray-200 rounded-xl p-4 flex flex-col gap-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs px-2 py-0.5 rounded bg-gray-100 text-gray-700">
                          {kode}
                        </span>
                        <h4 className="font-semibold text-gray-900">{item.nama_lengkap}</h4>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_BADGE[item.status] || STATUS_BADGE.pending}`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 mt-1">
                        {item.email} • {item.telepon} • Asal: {item.asal_sekolah || '-'}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Ortu/Wali: {item.nama_orang_tua} ({item.telepon_orang_tua})
                      </p>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                      <select
                        aria-label={`Ubah status ${item.nama_lengkap}`}
                        value={item.status}
                        disabled={updatingId === item.id}
                        onChange={(e) =>
                          handleStatusChange(item.id, e.target.value as PendaftaranStatus)
                        }
                        className="flex-1 sm:flex-initial text-xs border border-slate-300 rounded-lg px-2.5 py-2 bg-white min-h-[36px]"
                      >
                        {PENDAFTARAN_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      <AdminButton
                        size="sm"
                        variant="danger"
                        icon={Trash2}
                        onClick={() => setConfirmTarget({ id: item.id, nama: item.nama_lengkap })}
                      >
                        Hapus
                      </AdminButton>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </AdminCard>

      <AdminConfirmModal
        isOpen={Boolean(confirmTarget)}
        title="Hapus Data Pendaftar"
        description={`Yakin ingin menghapus data pendaftaran "${confirmTarget?.nama || ''}"?`}
        loading={deleteLoading}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  )
}
