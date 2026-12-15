'use client'

import { BookOpen, Edit, Plus, Trash2 } from 'lucide-react'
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

interface Program {
  id: number
  nama: string
  deskripsi: string
  kategori: string
  durasi?: string
  target?: string
  manfaat?: string[]
  persyaratan?: string[]
  biaya?: number
  aktif: boolean
}

const KATEGORI_OPTIONS = [
  { value: 'akademik', label: 'Akademik' },
  { value: 'bahasa', label: 'Bahasa' },
  { value: 'teknologi', label: 'Teknologi' },
  { value: 'karakter', label: 'Karakter' },
  { value: 'lainnya', label: 'Lainnya' },
]

const EMPTY_FORM = {
  nama: '',
  deskripsi: '',
  kategori: '',
  durasi: '',
  target: '',
  manfaatText: '',
  persyaratanText: '',
  biaya: 0,
  aktif: true,
}

export default function AdminProgram() {
  const { items, loading, saving, deleteLoading, alert, setAlert, saveItem, deleteItem } =
    useAdminCrud<Program>({
      endpoint: '/api/program',
      listEndpoint: '/api/program?all=1',
      resourceLabel: 'Program',
    })

  const [form, setForm] = useState(EMPTY_FORM)
  const [editId, setEditId] = useState<number | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [confirmTarget, setConfirmTarget] = useState<{ id: number; nama: string } | null>(null)

  const openCreate = () => {
    setForm(EMPTY_FORM)
    setEditId(null)
    setShowModal(true)
  }

  const openEdit = (item: Program) => {
    setForm({
      nama: item.nama,
      deskripsi: item.deskripsi,
      kategori: item.kategori || '',
      durasi: item.durasi || '',
      target: item.target || '',
      manfaatText: Array.isArray(item.manfaat) ? item.manfaat.join('\n') : '',
      persyaratanText: Array.isArray(item.persyaratan) ? item.persyaratan.join('\n') : '',
      biaya: item.biaya || 0,
      aktif: item.aktif !== false,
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
    const payload = {
      nama: form.nama,
      deskripsi: form.deskripsi,
      kategori: form.kategori,
      durasi: form.durasi,
      target: form.target,
      manfaat: form.manfaatText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      persyaratan: form.persyaratanText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      biaya: form.biaya,
      aktif: form.aktif,
    }
    const ok = await saveItem(payload, editId)
    if (ok) {
      setShowModal(false)
      setEditId(null)
      setForm(EMPTY_FORM)
    }
  }

  if (loading) {
    return (
      <AdminCard
        title="Kelola Program"
        description="Kelola program unggulan sekolah"
        icon={BookOpen}
      >
        <LoadingSpinner message="Memuat data program..." />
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
        title="Kelola Program"
        description="Tambah, edit, atau hapus program unggulan"
        icon={BookOpen}
      >
        <div className="flex justify-end mb-6">
          <AdminButton onClick={openCreate} icon={Plus}>
            Tambah Program
          </AdminButton>
        </div>

        {items.length === 0 ? (
          <p className="text-center text-gray-500 py-8">Belum ada data program.</p>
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
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        item.aktif ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {item.aktif ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 line-clamp-2">{item.deskripsi}</p>
                  <p className="text-xs text-gray-500 mt-2 capitalize">
                    {item.kategori} {item.durasi ? `• ${item.durasi}` : ''}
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
        title={editId ? 'Edit Program' : 'Tambah Program'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <AdminFormField label="Nama Program" required>
            <AdminInput
              value={form.nama}
              onChange={(val) => setForm((p) => ({ ...p, nama: val }))}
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <AdminFormField label="Kategori" required>
              <AdminSelect
                value={form.kategori}
                onChange={(val) => setForm((p) => ({ ...p, kategori: val }))}
                options={KATEGORI_OPTIONS}
                required
              />
            </AdminFormField>
            <AdminFormField label="Durasi">
              <AdminInput
                value={form.durasi}
                onChange={(val) => setForm((p) => ({ ...p, durasi: val }))}
                placeholder="1 Semester"
              />
            </AdminFormField>
            <AdminFormField label="Biaya (Rp)">
              <AdminInput
                type="number"
                min={0}
                value={form.biaya}
                onChange={(val) => setForm((p) => ({ ...p, biaya: Number(val) || 0 }))}
              />
            </AdminFormField>
          </div>
          <AdminFormField label="Target Peserta">
            <AdminInput
              value={form.target}
              onChange={(val) => setForm((p) => ({ ...p, target: val }))}
              placeholder="Siswa kelas X-XII"
            />
          </AdminFormField>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminFormField label="Manfaat (1 per baris)">
              <AdminTextarea
                value={form.manfaatText}
                onChange={(val) => setForm((p) => ({ ...p, manfaatText: val }))}
                rows={3}
              />
            </AdminFormField>
            <AdminFormField label="Persyaratan (1 per baris)">
              <AdminTextarea
                value={form.persyaratanText}
                onChange={(val) => setForm((p) => ({ ...p, persyaratanText: val }))}
                rows={3}
              />
            </AdminFormField>
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={form.aktif}
              onChange={(e) => setForm((p) => ({ ...p, aktif: e.target.checked }))}
              className="rounded border-gray-300 text-primary focus:ring-primary"
            />
            Program aktif
          </label>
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
        title="Hapus Program"
        description={`Yakin ingin menghapus program "${confirmTarget?.nama || ''}"?`}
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
