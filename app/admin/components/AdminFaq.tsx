'use client'

import { Edit, HelpCircle, Plus, Trash2 } from 'lucide-react'
import { type FormEvent, useCallback, useEffect, useState } from 'react'
import { LoadingSpinner } from '../../../components/LoadingSpinner'
import { logError } from '../../utils/logger'
import { adminFetch, adminJsonInit } from '../utils/adminApi'
import { AdminButton, AdminCard, AdminFormField, AdminInput, AdminTextarea } from './KomponenForm'
import { AdminAlert, AdminConfirmModal, AdminModal } from './KomponenUi'

interface FaqItem {
  id: number
  q: string
  a: string
}

export default function AdminFaq() {
  const [items, setItems] = useState<FaqItem[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [form, setForm] = useState({ q: '', a: '' })
  const [confirmTarget, setConfirmTarget] = useState<FaqItem | null>(null)

  const fetchFaq = useCallback(async () => {
    try {
      const data = await adminFetch<FaqItem[]>('/api/faq', undefined, 'Gagal memuat FAQ')
      setItems(Array.isArray(data) ? data : [])
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Gagal memuat FAQ'
      logError('Error fetching FAQ', msg, 'ADMIN')
      setAlert({ type: 'error', text: msg })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchFaq()
  }, [fetchFaq])

  const persist = async (nextItems: FaqItem[], successText: string) => {
    setSaving(true)
    setAlert(null)
    try {
      await adminFetch(
        '/api/faq',
        adminJsonInit('POST', { items: nextItems }),
        'Gagal menyimpan FAQ'
      )
      setItems(nextItems)
      setAlert({ type: 'success', text: successText })
      return true
    } catch (error) {
      setAlert({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal menyimpan FAQ',
      })
      return false
    } finally {
      setSaving(false)
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.q.trim() || !form.a.trim()) {
      setAlert({ type: 'error', text: 'Pertanyaan dan jawaban wajib diisi!' })
      return
    }
    const nextList = editId
      ? items.map((item) =>
          item.id === editId ? { ...item, q: form.q.trim(), a: form.a.trim() } : item
        )
      : [...items, { id: Date.now(), q: form.q.trim(), a: form.a.trim() }]

    const ok = await persist(
      nextList,
      editId ? 'FAQ berhasil diperbarui!' : 'FAQ berhasil ditambahkan!'
    )
    if (ok) {
      setShowModal(false)
      setEditId(null)
      setForm({ q: '', a: '' })
    }
  }

  if (loading) {
    return (
      <AdminCard
        title="Kelola FAQ"
        description="Kelola pertanyaan yang sering diajukan"
        icon={HelpCircle}
      >
        <LoadingSpinner message="Memuat FAQ..." />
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
        title="Kelola FAQ"
        description="Tambah, ubah, atau hapus daftar tanya jawab"
        icon={HelpCircle}
      >
        <div className="flex justify-end mb-6">
          <AdminButton
            icon={Plus}
            onClick={() => {
              setForm({ q: '', a: '' })
              setEditId(null)
              setShowModal(true)
            }}
          >
            Tambah FAQ
          </AdminButton>
        </div>

        {items.length === 0 ? (
          <p className="text-center text-gray-500 py-8">Belum ada FAQ.</p>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="border border-gray-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <h4 className="font-semibold text-gray-900">{item.q}</h4>
                  <p className="text-sm text-gray-600 mt-1">{item.a}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <AdminButton
                    size="sm"
                    variant="outline"
                    icon={Edit}
                    onClick={() => {
                      setForm({ q: item.q, a: item.a })
                      setEditId(item.id)
                      setShowModal(true)
                    }}
                  >
                    Edit
                  </AdminButton>
                  <AdminButton
                    size="sm"
                    variant="danger"
                    icon={Trash2}
                    onClick={() => setConfirmTarget(item)}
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
        title={editId ? 'Edit FAQ' : 'Tambah FAQ'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <AdminFormField label="Pertanyaan" required>
            <AdminInput
              value={form.q}
              onChange={(val) => setForm((p) => ({ ...p, q: val }))}
              placeholder="Contoh: Bagaimana alur pendaftaran PPDB?"
              required
            />
          </AdminFormField>
          <AdminFormField label="Jawaban" required>
            <AdminTextarea
              value={form.a}
              onChange={(val) => setForm((p) => ({ ...p, a: val }))}
              rows={4}
              required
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
        title="Hapus FAQ"
        description={`Yakin ingin menghapus pertanyaan "${confirmTarget?.q || ''}"?`}
        loading={saving}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={async () => {
          if (!confirmTarget) return
          const ok = await persist(
            items.filter((i) => i.id !== confirmTarget.id),
            'FAQ berhasil dihapus!'
          )
          if (ok) setConfirmTarget(null)
        }}
      />
    </div>
  )
}
