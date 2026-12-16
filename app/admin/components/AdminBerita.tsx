'use client'

import { Edit, Newspaper, Plus, Trash2 } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { LoadingSpinner } from '../../../components/LoadingSpinner'
import { formatDateID } from '../../utils/urlHelpers'
import { useAdminCrud } from '../hooks/useAdminCrud'
import AdminImageInput from './AdminImageInput'
import { AdminButton, AdminCard, AdminFormField, AdminInput, AdminTextarea } from './KomponenForm'
import { AdminAlert, AdminConfirmModal, AdminModal } from './KomponenUi'

interface Berita {
  id: number
  judul: string
  deskripsi: string
  gambar?: string
  tanggal: string
  konten?: string
}

const EMPTY_FORM = {
  judul: '',
  deskripsi: '',
  konten: '',
  gambar: '',
}

export default function AdminBerita() {
  const { items, loading, saving, deleteLoading, alert, setAlert, saveItem, deleteItem } =
    useAdminCrud<Berita>({
      endpoint: '/api/berita',
      resourceLabel: 'Berita',
      updateMode: 'path-put',
      deleteMode: 'path',
    })

  const [form, setForm] = useState(EMPTY_FORM)
  const [editId, setEditId] = useState<number | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [confirmTarget, setConfirmTarget] = useState<{ id: number; judul: string } | null>(null)

  const openCreate = () => {
    setForm(EMPTY_FORM)
    setEditId(null)
    setShowModal(true)
  }

  const openEdit = (item: Berita) => {
    setForm({
      judul: item.judul,
      deskripsi: item.deskripsi,
      konten: item.konten || '',
      gambar: item.gambar || '',
    })
    setEditId(item.id)
    setShowModal(true)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.judul.trim() || !form.deskripsi.trim() || !form.konten.trim()) {
      setAlert({ type: 'error', text: 'Judul, deskripsi, dan konten wajib diisi!' })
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
        title="Kelola Berita"
        description="Kelola berita dan artikel sekolah"
        icon={Newspaper}
      >
        <LoadingSpinner message="Memuat daftar berita..." />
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
        title="Kelola Berita"
        description="Tambah, edit, atau hapus artikel berita sekolah"
        icon={Newspaper}
      >
        <div className="flex justify-end mb-6">
          <AdminButton onClick={openCreate} icon={Plus}>
            Tambah Berita
          </AdminButton>
        </div>

        {items.length === 0 ? (
          <p className="text-center text-gray-500 py-8">Belum ada berita.</p>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="border border-gray-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <h3 className="font-semibold text-gray-900 line-clamp-1">{item.judul}</h3>
                  <p className="text-sm text-gray-600 line-clamp-2 mt-1">{item.deskripsi}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {item.tanggal ? formatDateID(item.tanggal) : '-'}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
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
        title={editId ? 'Edit Berita' : 'Tambah Berita'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <AdminFormField label="Judul Berita" required>
            <AdminInput
              value={form.judul}
              onChange={(val) => setForm((p) => ({ ...p, judul: val }))}
              required
            />
          </AdminFormField>
          <AdminFormField label="Deskripsi Singkat" required>
            <AdminTextarea
              value={form.deskripsi}
              onChange={(val) => setForm((p) => ({ ...p, deskripsi: val }))}
              rows={2}
              required
            />
          </AdminFormField>
          <AdminFormField label="Konten (Markdown)" required>
            <AdminTextarea
              value={form.konten}
              onChange={(val) => setForm((p) => ({ ...p, konten: val }))}
              rows={6}
              required
            />
          </AdminFormField>
          <AdminFormField label="Gambar Berita">
            <AdminImageInput
              bucket="berita"
              value={form.gambar}
              onChange={(val) => setForm((p) => ({ ...p, gambar: val }))}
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
        title="Hapus Berita"
        description={`Yakin ingin menghapus berita "${confirmTarget?.judul || ''}"?`}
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
