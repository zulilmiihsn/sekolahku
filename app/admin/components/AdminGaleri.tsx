'use client'

import { Trash2, UploadCloud } from 'lucide-react'
import { type ChangeEvent, useState } from 'react'
import { LoadingSpinner } from '../../../components/LoadingSpinner'
import { useAdminCrud } from '../hooks/useAdminCrud'
import { uploadAdminImage } from '../utils/uploadImage'
import { AdminButton, AdminCard } from './KomponenForm'
import { AdminAlert, AdminConfirmModal } from './KomponenUi'

interface GaleriItem {
  id: number
  judul: string
  deskripsi?: string
  foto?: string | string[]
  kategori?: string
  tanggal?: string
}

export default function AdminGaleri() {
  const { items, loading, deleteLoading, alert, setAlert, refresh } = useAdminCrud<GaleriItem>({
    endpoint: '/api/galeri',
    resourceLabel: 'Galeri',
  })

  const [uploading, setUploading] = useState(false)
  const [confirmPath, setConfirmPath] = useState<{ judul: string; path: string } | null>(null)

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setAlert(null)
    try {
      await uploadAdminImage('galeri', file)
      await refresh()
      setAlert({ type: 'success', text: 'Gambar berhasil diunggah ke bucket galeri!' })
    } catch (err) {
      setAlert({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal mengunggah gambar',
      })
    } finally {
      setUploading(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!confirmPath) return
    try {
      const res = await fetch('/api/galeri', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: confirmPath.path }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        setAlert({ type: 'error', text: err.error || 'Gagal menghapus gambar!' })
        return
      }
      await refresh()
      setAlert({ type: 'success', text: 'Gambar berhasil dihapus!' })
      setConfirmPath(null)
    } catch {
      setAlert({ type: 'error', text: 'Gagal menghapus gambar!' })
    }
  }

  if (loading) {
    return (
      <AdminCard
        title="Kelola Galeri"
        description="Unggah dan kelola foto kegiatan sekolah"
        icon={UploadCloud}
      >
        <LoadingSpinner message="Memuat galeri..." />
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
        title="Kelola Galeri"
        description="Unggah dan kelola foto kegiatan sekolah"
        icon={UploadCloud}
      >
        <div className="mb-6">
          <label className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg cursor-pointer hover:bg-accent transition-colors text-sm font-medium">
            <UploadCloud className="w-4 h-4" aria-hidden="true" />
            {uploading ? 'Mengunggah...' : 'Unggah Gambar (Maks 5 MB)'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>

        {items.length === 0 ? (
          <p className="text-center text-gray-500 py-8">Belum ada item galeri.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((item) => {
              const firstFoto = Array.isArray(item.foto) ? item.foto[0] : item.foto
              const storagePath = firstFoto ? firstFoto.split('/galeri/')[1] || firstFoto : ''
              return (
                <div
                  key={item.id}
                  className="border border-gray-200 rounded-xl p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <h4 className="font-semibold text-gray-900 line-clamp-1">{item.judul}</h4>
                    <p className="text-sm text-gray-600 line-clamp-2 mt-1">
                      {item.deskripsi || '-'}
                    </p>
                  </div>
                  {storagePath && (
                    <div className="flex justify-end">
                      <AdminButton
                        size="sm"
                        variant="danger"
                        icon={Trash2}
                        onClick={() => setConfirmPath({ judul: item.judul, path: storagePath })}
                      >
                        Hapus File
                      </AdminButton>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </AdminCard>

      <AdminConfirmModal
        isOpen={Boolean(confirmPath)}
        title="Hapus Gambar Galeri"
        description={`Yakin ingin menghapus gambar untuk "${confirmPath?.judul || ''}"?`}
        loading={deleteLoading}
        onCancel={() => setConfirmPath(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
