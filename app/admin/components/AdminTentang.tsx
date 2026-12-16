'use client'

import { BookOpen, ExternalLink, Heart, Plus, Save, Target, Trash2, Users } from 'lucide-react'
import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { LoadingSpinner } from '../../../components/LoadingSpinner'
import { DEFAULT_TENTANG_NILAI, normalizeTentangNilai } from '../../utils/defaults'
import { logError } from '../../utils/logger'
import { adminFetch, adminJsonInit } from '../utils/adminApi'
import { AdminButton, AdminCard, AdminFormField, AdminInput, AdminTextarea } from './KomponenForm'
import { AdminAlert } from './KomponenUi'

interface MisiEntry {
  id: string
  text: string
}

interface NilaiEntry {
  id: string
  judul: string
  deskripsi: string
}

interface TentangData {
  sejarah: string
  visi: string
  misi: MisiEntry[]
  nilai: NilaiEntry[]
}

interface ProfilSekolahRow {
  section?: string
  konten?: string | { sejarah?: string; visi?: string; misi?: unknown; nilai?: unknown }
}

function toMisiEntries(items: unknown): MisiEntry[] {
  if (!Array.isArray(items)) return []
  return items.map((text, idx) => ({ id: `misi-${idx}-${Date.now()}`, text: String(text) }))
}

function toNilaiEntries(items: unknown): NilaiEntry[] {
  const normalized = normalizeTentangNilai(items)
  const source = normalized.length > 0 ? normalized : DEFAULT_TENTANG_NILAI
  return source.map((item, idx) => ({
    id: `nilai-${idx}-${Date.now()}`,
    judul: item.judul,
    deskripsi: item.deskripsi,
  }))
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
      const rows = await adminFetch<ProfilSekolahRow[]>(
        '/api/profil-sekolah',
        undefined,
        'Gagal memuat data tentang sekolah'
      )
      const tentangRow = Array.isArray(rows)
        ? rows.find((item) => item.section === 'tentang')
        : null
      if (tentangRow?.konten) {
        const parsed =
          typeof tentangRow.konten === 'string' ? JSON.parse(tentangRow.konten) : tentangRow.konten
        setData({
          sejarah: parsed.sejarah || '',
          visi: parsed.visi || '',
          misi: toMisiEntries(parsed.misi),
          nilai: toNilaiEntries(parsed.nilai),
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
      await adminFetch(
        '/api/profil-sekolah',
        adminJsonInit('POST', {
          section: 'tentang',
          konten: {
            sejarah: data.sejarah.trim(),
            visi: data.visi.trim(),
            misi: data.misi.map((m) => m.text.trim()).filter(Boolean),
            nilai: data.nilai
              .map((n) => ({ judul: n.judul.trim(), deskripsi: n.deskripsi.trim() }))
              .filter((n) => n.judul.length > 0),
          },
        }),
        'Gagal menyimpan data!'
      )
      setMessage('Sejarah, Visi, Misi, dan Nilai Sekolah berhasil diperbarui!')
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

  const updateNilai = (id: string, patch: Partial<Pick<NilaiEntry, 'judul' | 'deskripsi'>>) => {
    setData((prev) => ({
      ...prev,
      nilai: prev.nilai.map((n) => (n.id === id ? { ...n, ...patch } : n)),
    }))
  }

  const addNilai = () => {
    setData((prev) => ({
      ...prev,
      nilai: [...prev.nilai, { id: `nilai-${crypto.randomUUID()}`, judul: '', deskripsi: '' }],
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
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-white border border-slate-200/80 text-xs sm:text-sm text-slate-600">
        <span>
          Semua teks di bawah ini tampil di halaman publik{' '}
          <strong className="font-mono text-slate-900">/tentang</strong>.
        </span>
        <Link
          href="/tentang"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-semibold text-primary hover:text-accent"
        >
          Lihat Halaman Tentang
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      {message && (
        <AdminAlert
          type={message.includes('berhasil') ? 'success' : 'error'}
          onClose={() => setMessage('')}
        >
          {message}
        </AdminAlert>
      )}

      <AdminCard
        title="1. Sejarah Sekolah"
        description="Paragraf pembuka tentang latar belakang dan perjalanan sekolah di bagian atas halaman /tentang."
        icon={BookOpen}
      >
        <AdminFormField label="Teks Sejarah Sekolah" required>
          <AdminTextarea
            value={data.sejarah}
            onChange={(val) => setData((prev) => ({ ...prev, sejarah: val }))}
            placeholder="Ceritakan sejarah berdirinya sekolah..."
            rows={5}
            required
          />
        </AdminFormField>
      </AdminCard>

      <AdminCard
        title="2. Visi Sekolah"
        description="Kalimat cita-cita utama sekolah (tampil berdampingan dengan Misi di halaman /tentang)."
        icon={Target}
      >
        <AdminFormField label="Pernyataan Visi" required>
          <AdminTextarea
            value={data.visi}
            onChange={(val) => setData((prev) => ({ ...prev, visi: val }))}
            placeholder="Tuliskan visi sekolah..."
            rows={3}
            required
          />
        </AdminFormField>
      </AdminCard>

      <AdminCard
        title="3. Misi Sekolah"
        description="Daftar poin langkah nyata untuk mewujudkan visi sekolah (otomatis bernomor urut)."
        icon={Users}
      >
        <div className="space-y-3">
          {data.misi.map((item, index) => (
            <div key={item.id} className="flex items-start gap-3">
              <div className="w-8 h-8 bg-primary/10 text-primary rounded-full flex items-center justify-center flex-shrink-0 font-bold text-xs mt-1">
                {index + 1}
              </div>
              <div className="flex-1">
                <AdminTextarea
                  value={item.text}
                  onChange={(val) => updateMisi(item.id, val)}
                  placeholder={`Tuliskan poin misi ke-${index + 1}...`}
                  rows={2}
                />
              </div>
              <button
                type="button"
                aria-label={`Hapus misi ${index + 1}`}
                title="Hapus poin misi"
                onClick={() => removeMisi(item.id)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors mt-1 min-h-[36px] min-w-[36px] flex items-center justify-center"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ))}
          <AdminButton onClick={addMisi} variant="outline" size="sm" icon={Plus}>
            Tambah Poin Misi
          </AdminButton>
        </div>
      </AdminCard>

      <AdminCard
        title="4. Nilai-Nilai Kami"
        description="Kartu karakter dan budaya sekolah di bagian bawah halaman /tentang (tiap kartu memiliki judul dan penjelasan singkat)."
        icon={Heart}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.nilai.map((item, index) => (
              <div
                key={item.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-600">Nilai #{index + 1}</span>
                  <button
                    type="button"
                    aria-label={`Hapus nilai ${item.judul || index + 1}`}
                    title="Hapus nilai ini"
                    onClick={() => removeNilai(item.id)}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
                <AdminFormField label="Nama Nilai" required>
                  <AdminInput
                    value={item.judul}
                    onChange={(val) => updateNilai(item.id, { judul: val })}
                    placeholder="Contoh: Integritas"
                  />
                </AdminFormField>
                <AdminFormField label="Penjelasan Singkat">
                  <AdminTextarea
                    value={item.deskripsi}
                    onChange={(val) => updateNilai(item.id, { deskripsi: val })}
                    rows={2}
                    placeholder="Contoh: Menjunjung tinggi kejujuran dan transparansi dalam setiap tindakan"
                  />
                </AdminFormField>
              </div>
            ))}
          </div>
          <AdminButton onClick={addNilai} variant="outline" size="sm" icon={Plus}>
            Tambah Kartu Nilai
          </AdminButton>
        </div>
      </AdminCard>

      <div className="flex justify-end">
        <AdminButton onClick={handleSave} loading={saving} icon={Save} size="lg">
          Simpan Perubahan Tentang Sekolah
        </AdminButton>
      </div>
    </div>
  )
}
