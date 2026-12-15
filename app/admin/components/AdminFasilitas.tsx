'use client'

import { Building2, Edit, Plus, Trash2 } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { LoadingSpinner } from '../../../components/LoadingSpinner'
import { useAdminCrud } from '../hooks/useAdminCrud'
import {
  AdminButton,
  AdminCard,
  AdminFormField,
  AdminInput,
  AdminSelect,
  AdminTextarea,
} from './KomponenForm'
import { AdminAlert, AdminConfirmModal, AdminModal } from './KomponenUi'

type FasilitasStatus = 'tersedia' | 'maintenance' | 'tidak_tersedia'

interface Fasilitas {
  id: number
  nama: string
  deskripsi: string
  kategori: string
  kapasitas?: number
  status: FasilitasStatus
  foto?: string
}

const KATEGORI_OPTIONS = [
  { value: 'akademik', label: 'Akademik' },
  { value: 'olahraga', label: 'Olahraga' },
  { value: 'teknologi', label: 'Teknologi' },
  { value: 'kesehatan', label: 'Kesehatan' },
  { value: 'ibadah', label: 'Ibadah' },
  { value: 'lainnya', label: 'Lainnya' },
]

const STATUS_OPTIONS = [
  { value: 'tersedia', label: 'Tersedia' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'tidak_tersedia', label: 'Tidak Tersedia' },
]

const STATUS_BADGE: Record<FasilitasStatus, string> = {
  tersedia: 'bg-green-100 text-green-700',
  maintenance: 'bg-yellow-100 text-yellow-700',
  tidak_tersedia: 'bg-red-100 text-red-700',
}

const EMPTY_FORM = {
  nama: '',
  deskripsi: '',
  kategori: '',
  kapasitas: 0,
  status: 'tersedia' as FasilitasStatus,
  foto: '',
}

export default function AdminFasilitas() {
  const { items, loading, saving, deleteLoading, alert, setAlert, saveItem, deleteItem } =
    useAdminCrud<Fasilitas>({ endpoint: '/api/fasilitas', resourceLabel: 'Fasilitas' })

  const [form, setForm] = useState(EMPTY_FORM)
  const [editId, setEditId] = useState<number | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [confirmTarget, setConfirmTarget] = useState<{ id: number; nama: string } | null>(null)

  const openCreate = () => {
    setForm(EMPTY_FORM)
    setEditId(null)
    setShowModal(true)
  }

  const openEdit = (item: Fasilitas) => {
    setForm({
      nama: item.nama,
      deskripsi: item.deskripsi,
      kategori: item.kategori,
      kapasitas: item.kapasitas || 0,
      status: item.status || 'tersedia',
      foto: item.foto || '',
    })
    setEditId(item.id)
    setShowModal(true)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.nama.trim() || !form.deskripsi.trim() || !form.kategori) {
      setAlert({ type: 'error', text: 'Nama, deskripsi, dan kategori wajib diisi!' })
      return
    }
    const ok = await saveItem(form, editId)
    if (ok) {
      setShowModal(false)
      setEditId(null)
      setForm(EMPTY_FORM)
    }
  }

  if (loading) {
    return (
      <AdminCard
        title="Kelola Fasilitas"
        description="Kelola daftar fasilitas sekolah"
        icon={Building2}
      >
        <LoadingSpinner message="Memuat data fasilitas..." />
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
        title="Kelola Fasilitas"
        description="Tambah, edit, atau hapus fasilitas sekolah"
        icon={Building2}
      >
        <div className="flex justify-end mb-6">
          <AdminButton onClick={openCreate} icon={Plus}>
            Tambah Fasilitas
          </AdminButton>
        </div>

        {items.length === 0 ? (
          <p className="text-center text-gray-500 py-8">Belum ada data fasilitas.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="border border-gray-200 rounded-xl p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h4 className="font-semibold text-gray-900">{item.nama}</h4>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[item.status] || STATUS_BADGE.tersedia}`}
                    >
                      {item.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 line-clamp-2">{item.deskripsi}</p>
                  <p className="text-xs text-gray-500 mt-2 capitalize">
                    Kategori: {item.kategori}{' '}
                    {item.kapasitas ? `• Kapasitas: ${item.kapasitas}` : ''}
                  </p>
                </div>
                <div className="flex justify-end gap-2">
                  <AdminButton
                    size="sm"
                    variant="outline"
                    icon={Edit}
                    onClick={() => openEdit(item)}
                  >
                    Edit
                  </AdminButton>
                  <AdminButton
                    size="sm"
                    variant="danger"
                    icon={Trash2}
                    onClick={() => setConfirmTarget({ id: item.id, nama: item.nama })}
                  >
                    Hapus
                  </AdminButton>
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminCard>

      <AdminModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editId ? 'Edit Fasilitas' : 'Tambah Fasilitas'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <AdminFormField label="Nama Fasilitas" required>
            <AdminInput
              value={form.nama}
              onChange={(val) => setForm((p) => ({ ...p, nama: val }))}
              placeholder="Contoh: Laboratorium Komputer"
              required
            />
          </AdminFormField>
          <AdminFormField label="Deskripsi" required>
            <AdminTextarea
              value={form.deskripsi}
              onChange={(val) => setForm((p) => ({ ...p, deskripsi: val }))}
              placeholder="Deskripsi fasilitas"
              required
            />
          </AdminFormField>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminFormField label="Kategori" required>
              <AdminSelect
                value={form.kategori}
                onChange={(val) => setForm((p) => ({ ...p, kategori: val }))}
                options={KATEGORI_OPTIONS}
                required
              />
            </AdminFormField>
            <AdminFormField label="Status">
              <AdminSelect
                value={form.status}
                onChange={(val) => setForm((p) => ({ ...p, status: val as FasilitasStatus }))}
                options={STATUS_OPTIONS}
              />
            </AdminFormField>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminFormField label="Kapasitas">
              <AdminInput
                type="number"
                min={0}
                value={form.kapasitas}
                onChange={(val) => setForm((p) => ({ ...p, kapasitas: Number(val) || 0 }))}
              />
            </AdminFormField>
            <AdminFormField label="URL Foto">
              <AdminInput
                type="url"
                value={form.foto}
                onChange={(val) => setForm((p) => ({ ...p, foto: val }))}
                placeholder="https://..."
              />
            </AdminFormField>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <AdminButton variant="secondary" onClick={() => setShowModal(false)}>
              Batal
            </AdminButton>
            <AdminButton type="submit" loading={saving}>
              Simpan
            </AdminButton>
          </div>
        </form>
      </AdminModal>

      <AdminConfirmModal
        isOpen={Boolean(confirmTarget)}
        title="Hapus Fasilitas"
        description={`Yakin ingin menghapus fasilitas "${confirmTarget?.nama || ''}"?`}
        loading={deleteLoading}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={async () => {
          if (!confirmTarget) return
          const ok = await deleteItem(confirmTarget.id)
          if (ok) setConfirmTarget(null)
        }}
      />
    </div>
  )
}
