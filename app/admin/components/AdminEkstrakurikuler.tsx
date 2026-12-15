'use client'

import { BookOpen, Edit, Plus, Trash2 } from 'lucide-react'
import { type ChangeEvent, type FormEvent, useState } from 'react'
import { LoadingSpinner } from '../../../components/LoadingSpinner'
import { useAdminCrud } from '../hooks/useAdminCrud'
import { uploadAdminImage } from '../utils/uploadImage'
import { AdminButton, AdminCard, AdminFormField, AdminInput, AdminTextarea } from './KomponenForm'
import { AdminAlert, AdminConfirmModal, AdminModal } from './KomponenUi'

interface Ekstrakurikuler {
  id: number
  nama: string
  deskripsi: string
  foto?: string | string[]
  kategori?: string
  jadwal?: string
  pembina?: string
}

const EMPTY_FORM = {
  nama: '',
  deskripsi: '',
  kategori: '',
  jadwal: '',
  pembina: '',
  foto: [] as string[],
}

export default function AdminEkstrakurikuler() {
  const { items, loading, saving, deleteLoading, alert, setAlert, saveItem, deleteItem } =
    useAdminCrud<Ekstrakurikuler>({
      endpoint: '/api/ekstrakurikuler',
      resourceLabel: 'Ekstrakurikuler',
      deleteMode: 'query',
    })

  const [form, setForm] = useState(EMPTY_FORM)
  const [uploading, setUploading] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [confirmTarget, setConfirmTarget] = useState<{ id: number; nama: string } | null>(null)

  const openCreate = () => {
    setForm(EMPTY_FORM)
    setEditId(null)
    setShowModal(true)
  }

  const openEdit = (item: Ekstrakurikuler) => {
    const fotos = Array.isArray(item.foto) ? item.foto : item.foto ? [item.foto] : []
    setForm({
      nama: item.nama,
      deskripsi: item.deskripsi,
      kategori: item.kategori || '',
      jadwal: item.jadwal || '',
      pembina: item.pembina || '',
      foto: fotos,
    })
    setEditId(item.id)
    setShowModal(true)
  }

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const url = await uploadAdminImage('ekstrakurikuler', file)
      setForm((p) => ({ ...p, foto: [...p.foto, url] }))
    } catch (err) {
      setAlert({ type: 'error', text: err instanceof Error ? err.message : 'Upload gagal' })
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.nama.trim() || !form.deskripsi.trim()) {
      setAlert({ type: 'error', text: 'Nama dan deskripsi wajib diisi!' })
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
        title="Kelola Ekstrakurikuler"
        description="Kelola kegiatan ekstrakurikuler"
        icon={BookOpen}
      >
        <LoadingSpinner message="Memuat data ekstrakurikuler..." />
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
        title="Kelola Ekstrakurikuler"
        description="Tambah, edit, atau hapus kegiatan ekstrakurikuler"
        icon={BookOpen}
      >
        <div className="flex justify-end mb-6">
          <AdminButton onClick={openCreate} icon={Plus}>
            Tambah Ekstrakurikuler
          </AdminButton>
        </div>

        {items.length === 0 ? (
          <p className="text-center text-gray-500 py-8">Belum ada data ekstrakurikuler.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="border border-gray-200 rounded-xl p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <h4 className="font-semibold text-gray-900">{item.nama}</h4>
                  <p className="text-sm text-gray-600 line-clamp-2 mt-1">{item.deskripsi}</p>
                  {item.jadwal && (
                    <p className="text-xs text-gray-500 mt-2">Jadwal: {item.jadwal}</p>
                  )}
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
        title={editId ? 'Edit Ekstrakurikuler' : 'Tambah Ekstrakurikuler'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <AdminFormField label="Nama Ekstrakurikuler" required>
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminFormField label="Pembina">
              <AdminInput
                value={form.pembina}
                onChange={(val) => setForm((p) => ({ ...p, pembina: val }))}
              />
            </AdminFormField>
            <AdminFormField label="Jadwal">
              <AdminInput
                value={form.jadwal}
                onChange={(val) => setForm((p) => ({ ...p, jadwal: val }))}
              />
            </AdminFormField>
          </div>
          <AdminFormField label="Upload Foto (JPG/PNG/WebP, maks 5 MB)">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleFileChange}
              disabled={uploading}
              className="block w-full text-sm text-gray-600"
            />
            {uploading && <p className="text-xs text-primary mt-1">Mengunggah gambar...</p>}
            {form.foto.length > 0 && (
              <p className="text-xs text-gray-500 mt-1">{form.foto.length} foto terlampir</p>
            )}
          </AdminFormField>
          <div className="flex justify-end gap-3 pt-4">
            <AdminButton variant="secondary" onClick={() => setShowModal(false)}>
              Batal
            </AdminButton>
            <AdminButton type="submit" loading={saving || uploading}>
              Simpan
            </AdminButton>
          </div>
        </form>
      </AdminModal>

      <AdminConfirmModal
        isOpen={Boolean(confirmTarget)}
        title="Hapus Ekstrakurikuler"
        description={`Yakin ingin menghapus ekstrakurikuler "${confirmTarget?.nama || ''}"?`}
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
