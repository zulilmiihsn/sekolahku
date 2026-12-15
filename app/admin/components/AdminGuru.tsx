'use client'

import { Edit, Plus, Trash2, User, Users } from 'lucide-react'
import { type FormEvent, useEffect, useMemo, useState } from 'react'
import { LoadingSpinner } from '../../../components/LoadingSpinner'
import { logError } from '../../utils/logger'
import { useAdminCrud } from '../hooks/useAdminCrud'
import { adminFetch } from '../utils/adminApi'
import AdminImageInput from './AdminImageInput'
import { AdminButton, AdminCard, AdminFormField, AdminInput, AdminSelect } from './KomponenForm'
import { AdminAlert, AdminConfirmModal, AdminModal } from './KomponenUi'

interface Guru {
  id: number
  nama: string
  jabatan: string
  foto?: string
  kategori: string
}

interface KategoriOption {
  value: string
  label: string
}

const DEFAULT_KATEGORI: KategoriOption[] = [
  { value: 'guru', label: 'Guru' },
  { value: 'staff', label: 'Staff' },
]

const EMPTY_FORM = {
  nama: '',
  jabatan: '',
  foto: '',
  kategori: 'guru',
}

export default function AdminGuru() {
  const { items, loading, saving, deleteLoading, alert, setAlert, saveItem, deleteItem } =
    useAdminCrud<Guru>({ endpoint: '/api/guru', resourceLabel: 'Guru & Staff' })

  const [kategoriOptions, setKategoriOptions] = useState<KategoriOption[]>(DEFAULT_KATEGORI)
  const [form, setForm] = useState(EMPTY_FORM)
  const [editId, setEditId] = useState<number | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [confirmTarget, setConfirmTarget] = useState<{ id: number; nama: string } | null>(null)

  useEffect(() => {
    adminFetch<Array<{ key: string; label: string }>>(
      '/api/pengaturan/kategori-guru',
      undefined,
      'Gagal memuat kategori guru'
    )
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setKategoriOptions(data.map((k) => ({ value: k.key, label: k.label })))
        }
      })
      .catch((error: unknown) => {
        logError(
          'Error fetching kategori guru options',
          error instanceof Error ? error.message : String(error),
          'ADMIN'
        )
      })
  }, [])

  const grouped = useMemo(() => {
    return items.reduce<Record<string, Guru[]>>((acc, item) => {
      const key = item.kategori || 'guru'
      if (!acc[key]) acc[key] = []
      acc[key].push(item)
      return acc
    }, {})
  }, [items])

  const openCreate = () => {
    setForm(EMPTY_FORM)
    setEditId(null)
    setShowModal(true)
  }

  const openEdit = (item: Guru) => {
    setForm({
      nama: item.nama,
      jabatan: item.jabatan,
      foto: item.foto || '',
      kategori: item.kategori || 'guru',
    })
    setEditId(item.id)
    setShowModal(true)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.nama.trim() || !form.jabatan.trim()) {
      setAlert({ type: 'error', text: 'Nama dan jabatan wajib diisi!' })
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
        title="Kelola Guru & Staff"
        description="Kelola tenaga pendidik dan staff"
        icon={Users}
      >
        <LoadingSpinner message="Memuat data guru & staff..." />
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
        title="Kelola Guru & Staff"
        description="Tambah, edit, atau hapus data guru dan staff"
        icon={Users}
      >
        <div className="flex justify-end mb-6">
          <AdminButton onClick={openCreate} icon={Plus}>
            Tambah Guru / Staff
          </AdminButton>
        </div>

        {items.length === 0 ? (
          <p className="text-center text-gray-500 py-8">Belum ada data guru &amp; staff.</p>
        ) : (
          <div className="space-y-6">
            {Object.entries(grouped).map(([key, members]) => (
              <div key={key}>
                <h4 className="font-semibold text-primary mb-3 capitalize">
                  {kategoriOptions.find((k) => k.value === key)?.label || key.replace(/_/g, ' ')}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {members.map((item) => (
                    <div
                      key={item.id}
                      className="border border-gray-200 rounded-xl p-3 flex items-center gap-3"
                    >
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <User className="w-5 h-5 text-primary" aria-hidden="true" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-gray-900 truncate">{item.nama}</p>
                        <p className="text-xs text-gray-600 truncate">{item.jabatan}</p>
                      </div>
                      <div className="flex items-center gap-1">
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
              </div>
            ))}
          </div>
        )}
      </AdminCard>

      <AdminModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editId ? 'Edit Guru / Staff' : 'Tambah Guru / Staff'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <AdminFormField label="Nama Lengkap" required>
            <AdminInput
              value={form.nama}
              onChange={(val) => setForm((p) => ({ ...p, nama: val }))}
              required
            />
          </AdminFormField>
          <AdminFormField label="Jabatan" required>
            <AdminInput
              value={form.jabatan}
              onChange={(val) => setForm((p) => ({ ...p, jabatan: val }))}
              required
            />
          </AdminFormField>
          <AdminFormField label="Kategori" required>
            <AdminSelect
              value={form.kategori}
              onChange={(val) => setForm((p) => ({ ...p, kategori: val }))}
              options={kategoriOptions}
              required
            />
          </AdminFormField>
          <AdminFormField label="Foto Guru / Staff">
            <AdminImageInput
              bucket="guru"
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
        title="Hapus Guru / Staff"
        description={`Yakin ingin menghapus "${confirmTarget?.nama || ''}"?`}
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
