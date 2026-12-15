'use client'

import { BookOpen, Heart, Save, Target, Users } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { LoadingSpinner } from '../../../components/LoadingSpinner'
import { logError } from '../../utils/logger'
import { AdminButton, AdminCard, AdminFormField, AdminInput, AdminTextarea } from './KomponenForm'
import { AdminAlert } from './KomponenUi'

interface ListEntry {
  id: string
  text: string
}

interface TentangData {
  sejarah: string
  visi: string
  misi: ListEntry[]
  nilai: ListEntry[]
}

function toEntries(items: unknown, prefix: string): ListEntry[] {
  if (!Array.isArray(items)) return []
  return items.map((text, idx) => ({ id: `${prefix}-${idx}-${Date.now()}`, text: String(text) }))
}

export default function AdminTentang() {
  const [data, setData] = useState<TentangData>({
    sejarah: '',
    visi: '',
    misi: [],
    nilai: [],
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/profil-sekolah')
      if (!res.ok) throw new Error('Gagal memuat data tentang sekolah')
      const rows = await res.json()
      const tentangRow = Array.isArray(rows)
        ? rows.find((item: { section?: string; konten?: string }) => item.section === 'tentang')
        : null
      if (tentangRow?.konten) {
        const parsed =
          typeof tentangRow.konten === 'string' ? JSON.parse(tentangRow.konten) : tentangRow.konten
        setData({
          sejarah: parsed.sejarah || '',
          visi: parsed.visi || '',
          misi: toEntries(parsed.misi, 'misi'),
          nilai: toEntries(parsed.nilai, 'nilai'),
        })
      }
    } catch (error) {
      logError(
        'Error fetching tentang',
        error instanceof Error ? error.message : String(error),
        'ADMIN'
      )
      setMessage('Gagal memuat data tentang sekolah!')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchData()
  }, [fetchData])

  const handleSave = async () => {
    setSaving(true)
    setMessage('')

    try {
      const res = await fetch('/api/profil-sekolah', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          section: 'tentang',
          konten: {
            sejarah: data.sejarah,
            visi: data.visi,
            misi: data.misi.map((m) => m.text.trim()).filter(Boolean),
            nilai: data.nilai.map((n) => n.text.trim()).filter(Boolean),
          },
        }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || 'Gagal menyimpan data!')
      }
      setMessage('Data tentang sekolah berhasil diperbarui!')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Gagal menyimpan data!')
    } finally {
      setSaving(false)
    }
  }

  const updateMisi = (id: string, text: string) => {
    setData((prev) => ({
      ...prev,
      misi: prev.misi.map((m) => (m.id === id ? { ...m, text } : m)),
    }))
  }

  const addMisi = () => {
    setData((prev) => ({
      ...prev,
      misi: [...prev.misi, { id: `misi-${crypto.randomUUID()}`, text: '' }],
    }))
  }

  const removeMisi = (id: string) => {
    setData((prev) => ({ ...prev, misi: prev.misi.filter((m) => m.id !== id) }))
  }

  const updateNilai = (id: string, text: string) => {
    setData((prev) => ({
      ...prev,
      nilai: prev.nilai.map((n) => (n.id === id ? { ...n, text } : n)),
    }))
  }

  const addNilai = () => {
    setData((prev) => ({
      ...prev,
      nilai: [...prev.nilai, { id: `nilai-${crypto.randomUUID()}`, text: '' }],
    }))
  }

  const removeNilai = (id: string) => {
    setData((prev) => ({ ...prev, nilai: prev.nilai.filter((n) => n.id !== id) }))
  }

  if (loading) {
    return (
      <AdminCard
        title="Kelola Tentang Sekolah"
        description="Edit informasi sejarah, visi, misi, dan nilai-nilai sekolah"
        icon={BookOpen}
      >
        <LoadingSpinner message="Memuat data tentang sekolah..." />
      </AdminCard>
    )
  }

  return (
    <div className="space-y-6">
      {message && (
        <AdminAlert
          type={message.includes('berhasil') ? 'success' : 'error'}
          onClose={() => setMessage('')}
        >
          {message}
        </AdminAlert>
      )}

      <AdminCard
        title="Sejarah Sekolah"
        description="Edit sejarah berdirinya sekolah"
        icon={BookOpen}
      >
        <AdminFormField label="Sejarah Sekolah" required>
          <AdminTextarea
            value={data.sejarah}
            onChange={(val) => setData((prev) => ({ ...prev, sejarah: val }))}
            placeholder="Ceritakan sejarah berdirinya sekolah..."
            rows={5}
            required
          />
        </AdminFormField>
      </AdminCard>

      <AdminCard title="Visi Sekolah" description="Edit visi sekolah" icon={Target}>
        <AdminFormField label="Visi Sekolah" required>
          <AdminTextarea
            value={data.visi}
            onChange={(val) => setData((prev) => ({ ...prev, visi: val }))}
            placeholder="Tuliskan visi sekolah..."
            rows={3}
            required
          />
        </AdminFormField>
      </AdminCard>

      <AdminCard title="Misi Sekolah" description="Edit misi-misi sekolah" icon={Users}>
        <div className="space-y-4">
          {data.misi.map((item, index) => (
            <div key={item.id} className="flex items-start gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center flex-shrink-0 text-white font-bold text-sm mt-1">
                {index + 1}
              </div>
              <div className="flex-1">
                <AdminTextarea
                  value={item.text}
                  onChange={(val) => updateMisi(item.id, val)}
                  placeholder={`Misi ${index + 1}`}
                  rows={2}
                />
              </div>
              <button
                type="button"
                aria-label={`Hapus misi ${index + 1}`}
                onClick={() => removeMisi(item.id)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors mt-1"
              >
                ×
              </button>
            </div>
          ))}
          <AdminButton onClick={addMisi} variant="outline" icon={Users}>
            Tambah Misi
          </AdminButton>
        </div>
      </AdminCard>

      <AdminCard
        title="Nilai-Nilai Sekolah"
        description="Edit nilai-nilai yang dianut sekolah"
        icon={Heart}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.nilai.map((item, index) => (
              <div key={item.id} className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-primary/10 to-accent/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Heart className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1">
                  <AdminInput
                    value={item.text}
                    onChange={(val) => updateNilai(item.id, val)}
                    placeholder={`Nilai ${index + 1}`}
                  />
                </div>
                <button
                  type="button"
                  aria-label={`Hapus nilai ${index + 1}`}
                  onClick={() => removeNilai(item.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <AdminButton onClick={addNilai} variant="outline" icon={Heart}>
            Tambah Nilai
          </AdminButton>
        </div>
      </AdminCard>

      <div className="flex justify-end">
        <AdminButton onClick={handleSave} loading={saving} icon={Save} size="lg">
          Simpan Semua Perubahan
        </AdminButton>
      </div>
    </div>
  )
}
