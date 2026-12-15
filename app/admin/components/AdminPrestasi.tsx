'use client'

import { Award, Edit, Plus, Trash2 } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { LoadingSpinner } from '../../../components/LoadingSpinner'
import { useAdminCrud } from '../hooks/useAdminCrud'
import AdminImageInput from './AdminImageInput'
import {
  AdminButton,
  AdminCard,
  AdminFormField,
  AdminInput,
  AdminSelect,
  AdminTextarea,
} from './KomponenForm'
import { AdminAlert, AdminConfirmModal, AdminModal } from './KomponenUi'

interface Prestasi {
  id: number
  judul: string
  deskripsi: string
  kategori: string
  tingkat: string
  tahun: number
  pencapaian: string
  foto?: string
}

const KATEGORI_OPTIONS = [
  { value: 'akademik', label: 'Akademik' },
  { value: 'olahraga', label: 'Olahraga' },
  { value: 'seni', label: 'Seni & Budaya' },
  { value: 'teknologi', label: 'Teknologi' },
  { value: 'non-akademik', label: 'Non-Akademik' },
]

const TINGKAT_OPTIONS = [
  { value: 'sekolah', label: 'Sekolah' },
  { value: 'kabupaten', label: 'Kabupaten / Kota' },
  { value: 'provinsi', label: 'Provinsi' },
  { value: 'nasional', label: 'Nasional' },
  { value: 'internasional', label: 'Internasional' },
]

const EMPTY_FORM = {
  judul: '',
  deskripsi: '',
  kategori: '',
  tingkat: '',
  tahun: new Date().getFullYear(),
  pencapaian: '',
  foto: '',
}

export default function AdminPrestasi() {
  const { items, loading, saving, deleteLoading, alert, setAlert, saveItem, deleteItem } =
    useAdminCrud<Prestasi>({ endpoint: '/api/prestasi', resourceLabel: 'Prestasi' })

  const [form, setForm] = useState(EMPTY_FORM)
  const [editId, setEditId] = useState<number | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [confirmTarget, setConfirmTarget] = useState<{ id: number; judul: string } | null>(null)

  const openCreate = () => {
    setForm(EMPTY_FORM)
    setEditId(null)
    setShowModal(true)
  }

  const openEdit = (item: Prestasi) => {
    setForm({
      judul: item.judul,
      deskripsi: item.deskripsi,
      kategori: item.kategori,
      tingkat: item.tingkat,
      tahun: item.tahun || new Date().getFullYear(),
      pencapaian: item.pencapaian || '',
      foto: item.foto || '',
    })
    setEditId(item.id)
    setShowModal(true)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.judul.trim() || !form.deskripsi.trim() || !form.kategori || !form.tingkat) {
      setAlert({ type: 'error', text: 'Judul, deskripsi, kategori, dan tingkat wajib diisi!' })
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
      <AdminCard title="Kelola Prestasi" description="Kelola prestasi sekolah" icon={Award}>
        <LoadingSpinner message="Memuat data prestasi..." />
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
        title="Kelola Prestasi"
        description="Tambah, edit, atau hapus prestasi sekolah"
        icon={Award}
      >
        <div className="flex justify-end mb-6">
          <AdminButton onClick={openCreate} icon={Plus}>
            Tambah Prestasi
          </AdminButton>
        </div>

        {items.length === 0 ? (
          <p className="text-center text-gray-500 py-8">Belum ada data prestasi.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="border border-gray-200 rounded-xl p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h4 className="font-semibold text-gray-900">{item.judul}</h4>
                    <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary capitalize">
                      {item.tingkat}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 line-clamp-2">{item.deskripsi}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    {item.pencapaian} • {item.tahun}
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
                    onClick={() => setConfirmTarget({ id: item.id, judul: item.judul })}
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
        title={editId ? 'Edit Prestasi' : 'Tambah Prestasi'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <AdminFormField label="Judul Prestasi" required>
            <AdminInput
              value={form.judul}
              onChange={(val) => setForm((p) => ({ ...p, judul: val }))}
              required
            />
          </AdminFormField>
          <AdminFormField label="Deskripsi" required>
            <AdminTextarea
              value={form.deskripsi}
              onChange={(val) => setForm((p) => ({ ...p, deskripsi: val }))}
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
            <AdminFormField label="Tingkat" required>
              <AdminSelect
                value={form.tingkat}
                onChange={(val) => setForm((p) => ({ ...p, tingkat: val }))}
                options={TINGKAT_OPTIONS}
                required
              />
            </AdminFormField>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminFormField label="Pencapaian" required>
              <AdminInput
                value={form.pencapaian}
                onChange={(val) => setForm((p) => ({ ...p, pencapaian: val }))}
                placeholder="Juara 1"
                required
              />
            </AdminFormField>
            <AdminFormField label="Tahun" required>
              <AdminInput
                type="number"
                min={1900}
                max={2100}
                value={form.tahun}
                onChange={(val) =>
                  setForm((p) => ({ ...p, tahun: Number(val) || new Date().getFullYear() }))
                }
                required
              />
            </AdminFormField>
          </div>
          <AdminFormField label="Foto Prestasi">
            <AdminImageInput
              bucket="prestasi"
              value={form.foto}
              onChange={(val) => setForm((p) => ({ ...p, foto: val }))}
            />
          </AdminFormField>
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
        title="Hapus Prestasi"
        description={`Yakin ingin menghapus prestasi "${confirmTarget?.judul || ''}"?`}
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
