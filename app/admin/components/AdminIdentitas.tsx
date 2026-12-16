'use client'

import {
  Calendar,
  FileText,
  Image as ImageIcon,
  Megaphone,
  MessageSquareQuote,
  Network,
  Palette,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
} from 'lucide-react'
import { type FormEvent, useCallback, useEffect, useState } from 'react'
import { LoadingSpinner } from '../../../components/LoadingSpinner'
import {
  type AgendaItem,
  DEFAULT_IDENTITAS_SEKOLAH,
  type DokumenPublikItem,
  type IdentitasSekolah,
  type TestimoniItem,
} from '../../utils/defaults'
import { logError } from '../../utils/logger'
import { buildStrukturFromGuru, type GuruLike } from '../../utils/strukturHelpers'
import {
  DEFAULT_THEME,
  deriveThemePalette,
  resolveThemeCssVars,
  sanitizeHexColor,
  THEME_PRESETS,
} from '../../utils/themeHelpers'
import { adminFetch, adminJsonInit } from '../utils/adminApi'
import AdminImageInput from './AdminImageInput'
import AdminStrukturEditor from './AdminStrukturEditor'
import { AdminButton, AdminCard, AdminFormField, AdminInput, AdminTextarea } from './KomponenForm'
import { AdminAlert } from './KomponenUi'

function generateItemId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export default function AdminIdentitas() {
  const [form, setForm] = useState<IdentitasSekolah>(DEFAULT_IDENTITAS_SEKOLAH)
  const [guruList, setGuruList] = useState<GuruLike[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [syncingGuru, setSyncingGuru] = useState(false)
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const fetchIdentitas = useCallback(async () => {
    try {
      const [data, guruRows] = await Promise.all([
        adminFetch<IdentitasSekolah>(
          '/api/pengaturan/identitas',
          undefined,
          'Gagal memuat identitas sekolah'
        ),
        adminFetch<GuruLike[]>('/api/guru?all=1', undefined, 'Gagal memuat data guru').catch(
          () => [] as GuruLike[]
        ),
      ])
      if (Array.isArray(guruRows)) {
        setGuruList(guruRows)
      }
      setForm({
        ...DEFAULT_IDENTITAS_SEKOLAH,
        ...data,
        agenda: Array.isArray(data.agenda) ? data.agenda : [],
        dokumen: Array.isArray(data.dokumen) ? data.dokumen : [],
        testimoni: Array.isArray(data.testimoni) ? data.testimoni : [],
        struktur:
          Array.isArray(data.struktur) && data.struktur.length > 0
            ? data.struktur
            : DEFAULT_IDENTITAS_SEKOLAH.struktur,
      })
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Gagal memuat identitas sekolah'
      logError('Error fetching identitas sekolah', msg, 'ADMIN')
      setAlert({ type: 'error', text: msg })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchIdentitas()
  }, [fetchIdentitas])

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setAlert(null)
    try {
      await adminFetch(
        '/api/pengaturan/identitas',
        adminJsonInit('POST', form),
        'Gagal menyimpan identitas sekolah'
      )
      // Apply saved theme immediately in the active browser tab
      const vars = resolveThemeCssVars(form)
      for (const [prop, val] of Object.entries(vars)) {
        document.documentElement.style.setProperty(prop, val)
      }
      setAlert({
        type: 'success',
        text: 'Identitas resmi, tema warna, logo, hero, sambutan, agenda, dokumen, dan struktur berhasil disimpan.',
      })
    } catch (error) {
      setAlert({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal menyimpan identitas sekolah',
      })
    } finally {
      setSaving(false)
    }
  }

  const updateAgenda = (id: string, patch: Partial<AgendaItem>) => {
    setForm((prev) => ({
      ...prev,
      agenda: prev.agenda.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }))
  }

  const addAgenda = () => {
    setForm((prev) => ({
      ...prev,
      agenda: [
        ...prev.agenda,
        {
          id: generateItemId('ag'),
          judul: '',
          tanggal: '',
          kategori: 'Akademik',
          keterangan: '',
        },
      ],
    }))
  }

  const removeAgenda = (id: string) => {
    setForm((prev) => ({
      ...prev,
      agenda: prev.agenda.filter((item) => item.id !== id),
    }))
  }

  const updateDokumen = (id: string, patch: Partial<DokumenPublikItem>) => {
    setForm((prev) => ({
      ...prev,
      dokumen: prev.dokumen.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }))
  }

  const addDokumen = () => {
    setForm((prev) => ({
      ...prev,
      dokumen: [
        ...prev.dokumen,
        {
          id: generateItemId('doc'),
          judul: '',
          kategori: 'Umum',
          ukuran: 'PDF',
          url: '/',
        },
      ],
    }))
  }

  const removeDokumen = (id: string) => {
    setForm((prev) => ({
      ...prev,
      dokumen: prev.dokumen.filter((item) => item.id !== id),
    }))
  }

  const updateTestimoni = (id: string, patch: Partial<TestimoniItem>) => {
    setForm((prev) => ({
      ...prev,
      testimoni: prev.testimoni.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }))
  }

  const addTestimoni = () => {
    setForm((prev) => ({
      ...prev,
      testimoni: [
        ...prev.testimoni,
        {
          id: generateItemId('testi'),
          nama: '',
          peran: '',
          isi: '',
        },
      ],
    }))
  }

  const removeTestimoni = (id: string) => {
    setForm((prev) => ({
      ...prev,
      testimoni: prev.testimoni.filter((item) => item.id !== id),
    }))
  }

  const syncStrukturFromGuru = async () => {
    setSyncingGuru(true)
    setAlert(null)
    try {
      const guruRows = await adminFetch<GuruLike[]>(
        '/api/guru?all=1',
        undefined,
        'Gagal memuat data guru untuk sinkronisasi struktur'
      )
      if (!Array.isArray(guruRows) || guruRows.length === 0) {
        setAlert({
          type: 'error',
          text: 'Data guru masih kosong. Tambahkan data di menu Guru terlebih dahulu.',
        })
        return
      }
      setGuruList(guruRows)
      const generated = buildStrukturFromGuru(guruRows, form.kepsekNama || 'Kepala Sekolah')
      setForm((prev) => ({ ...prev, struktur: generated }))
      setAlert({
        type: 'success',
        text: `Bagan struktur otomatis disusun dari ${guruRows.length} data guru. Klik Simpan untuk menerbitkan.`,
      })
    } catch (error) {
      setAlert({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal menyinkronkan data guru',
      })
    } finally {
      setSyncingGuru(false)
    }
  }

  if (loading) {
    return (
      <div className="py-12 flex justify-center">
        <LoadingSpinner />
      </div>
    )
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {alert && (
        <AdminAlert type={alert.type} onClose={() => setAlert(null)}>
          {alert.text}
        </AdminAlert>
      )}

      <AdminCard
        title="Identitas Resmi & WhatsApp"
        description="Data legalitas sekolah yang tampil di beranda, metadata SEO, dan tombol konsultasi cepat."
        icon={ShieldCheck}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AdminFormField label="NPSN">
            <AdminInput
              value={form.npsn}
              onChange={(v) => setForm((p) => ({ ...p, npsn: v }))}
              placeholder="Contoh: 20100001"
            />
          </AdminFormField>
          <AdminFormField label="Akreditasi">
            <AdminInput
              value={form.akreditasi}
              onChange={(v) => setForm((p) => ({ ...p, akreditasi: v }))}
              placeholder="Contoh: A (Unggul)"
            />
          </AdminFormField>
          <AdminFormField label="Tahun Akreditasi">
            <AdminInput
              value={form.tahunAkreditasi}
              onChange={(v) => setForm((p) => ({ ...p, tahunAkreditasi: v }))}
              placeholder="Contoh: 2024"
            />
          </AdminFormField>
          <AdminFormField label="Kurikulum">
            <AdminInput
              value={form.kurikulum}
              onChange={(v) => setForm((p) => ({ ...p, kurikulum: v }))}
              placeholder="Contoh: Kurikulum Merdeka"
            />
          </AdminFormField>
          <AdminFormField label="Nomor WhatsApp Resmi (format internasional, mis. 62812...)">
            <AdminInput
              type="tel"
              value={form.whatsapp}
              onChange={(v) => setForm((p) => ({ ...p, whatsapp: v }))}
              placeholder="6281234567890"
            />
          </AdminFormField>
          <AdminFormField label="URL Instagram Resmi (opsional)">
            <AdminInput
              type="url"
              value={form.instagram}
              onChange={(v) => setForm((p) => ({ ...p, instagram: v }))}
              placeholder="https://instagram.com/sekolahanda"
            />
          </AdminFormField>
          <AdminFormField label="URL Facebook Resmi (opsional)">
            <AdminInput
              type="url"
              value={form.facebook}
              onChange={(v) => setForm((p) => ({ ...p, facebook: v }))}
              placeholder="https://facebook.com/sekolahanda"
            />
          </AdminFormField>
          <AdminFormField label="URL YouTube Resmi (opsional)">
            <AdminInput
              type="url"
              value={form.youtube}
              onChange={(v) => setForm((p) => ({ ...p, youtube: v }))}
              placeholder="https://youtube.com/@sekolahanda"
            />
          </AdminFormField>
        </div>
      </AdminCard>

      <AdminCard
        title="Logo Sekolah & Background Hero Beranda"
        description="Unggah logo resmi sekolah (tampil di Navbar, Footer, dan Kop Dokumen PDF) serta foto/video latar hero beranda. Kosongkan untuk otomatis memakai bawaan."
        icon={ImageIcon}
      >
        <div className="space-y-6">
          <AdminFormField label="Logo Resmi Sekolah (PNG transparan disarankan)">
            <AdminImageInput
              bucket="identitas"
              value={form.logoUrl}
              onChange={(v) => setForm((p) => ({ ...p, logoUrl: v }))}
              placeholder="https://... (kosongkan untuk memakai crest bawaan)"
              resetLabel="Pakai Logo Default"
            />
          </AdminFormField>

          <AdminFormField label="Foto atau Video Latar Hero (opsional)">
            <AdminImageInput
              bucket="identitas"
              allowVideo
              defaultPreviewUrl="/images/hero-kampus.jpg"
              value={form.heroMediaUrl}
              onChange={(v) => setForm((p) => ({ ...p, heroMediaUrl: v }))}
            />
          </AdminFormField>
        </div>
      </AdminCard>

      <AdminCard
        title="Warna Tema Website (Custom Bebas)"
        description="Pilih preset siap pakai atau tentukan warna heksadesimal bebas sesuai identitas sekolah. Berlaku di seluruh halaman publik, Footer, Kop Dokumen PDF, dan Portal Admin."
        icon={Palette}
      >
        <div className="space-y-5">
          {/* Curated Presets */}
          <div>
            <p className="text-xs font-semibold text-slate-600 mb-2">Preset Cepat</p>
            <div className="flex flex-wrap gap-2">
              {THEME_PRESETS.map((preset) => {
                const isSelected =
                  sanitizeHexColor(form.temaPrimary, DEFAULT_THEME.primary) === preset.primary &&
                  sanitizeHexColor(form.temaAccent, DEFAULT_THEME.accent) === preset.accent &&
                  sanitizeHexColor(form.temaDark, DEFAULT_THEME.dark) === preset.dark
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        temaPrimary: preset.primary,
                        temaAccent: preset.accent,
                        temaDark: preset.dark,
                      }))
                    }
                    className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                      isSelected
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span className="inline-flex items-center -space-x-1" aria-hidden="true">
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white shadow-sm"
                        style={{ backgroundColor: preset.primary }}
                      />
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white shadow-sm"
                        style={{ backgroundColor: preset.accent }}
                      />
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white shadow-sm"
                        style={{ backgroundColor: preset.dark }}
                      />
                    </span>
                    <span>{preset.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 3 Free Custom Color Pickers */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {(
              [
                {
                  key: 'temaPrimary' as const,
                  label: 'Warna Utama (Primary)',
                  fallback: DEFAULT_THEME.primary,
                  hint: 'Tombol utama, aksen judul, menu aktif',
                },
                {
                  key: 'temaAccent' as const,
                  label: 'Warna Aksen (Hover)',
                  fallback: DEFAULT_THEME.accent,
                  hint: 'Hover tombol, sorotan link & badge',
                },
                {
                  key: 'temaDark' as const,
                  label: 'Warna Gelap (Footer & Kop)',
                  fallback: DEFAULT_THEME.dark,
                  hint: 'Footer, kartu pimpinan, kop surat PDF',
                },
              ] as const
            ).map((field) => {
              const safeVal = sanitizeHexColor(form[field.key], field.fallback)
              return (
                <div
                  key={field.key}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2"
                >
                  <label
                    htmlFor={`theme-${field.key}`}
                    className="block text-xs font-semibold text-slate-800"
                  >
                    {field.label}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id={`theme-${field.key}`}
                      type="color"
                      value={safeVal}
                      onChange={(e) => setForm((p) => ({ ...p, [field.key]: e.target.value }))}
                      className="w-10 h-10 rounded-lg border border-slate-300 bg-white p-0.5 cursor-pointer flex-shrink-0"
                    />
                    <input
                      type="text"
                      aria-label={`Kode hex ${field.label}`}
                      value={form[field.key]}
                      onChange={(e) => setForm((p) => ({ ...p, [field.key]: e.target.value }))}
                      placeholder={field.fallback}
                      maxLength={7}
                      className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white font-mono text-xs text-slate-800 uppercase focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500">{field.hint}</p>
                </div>
              )
            })}
          </div>

          {/* Harmonize & Reset Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <AdminButton
              type="button"
              variant="outline"
              size="sm"
              icon={Sparkles}
              onClick={() => {
                const derived = deriveThemePalette(form.temaPrimary)
                setForm((p) => ({
                  ...p,
                  temaPrimary: derived.primary,
                  temaAccent: derived.accent,
                  temaDark: derived.dark,
                }))
              }}
            >
              Sesuaikan Aksen &amp; Gelap Otomatis
            </AdminButton>
            <AdminButton
              type="button"
              variant="secondary"
              size="sm"
              icon={RotateCcw}
              onClick={() =>
                setForm((p) => ({
                  ...p,
                  temaPrimary: DEFAULT_THEME.primary,
                  temaAccent: DEFAULT_THEME.accent,
                  temaDark: DEFAULT_THEME.dark,
                }))
              }
            >
              Reset Default
            </AdminButton>
          </div>

          {/* Live Theme Preview Strip */}
          <div className="rounded-xl border border-slate-200 overflow-hidden">
            <div className="bg-white px-4 py-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span
                  className="w-1 h-5 rounded-full"
                  style={{
                    backgroundColor: sanitizeHexColor(form.temaPrimary, DEFAULT_THEME.primary),
                  }}
                />
                <span className="text-xs font-bold text-slate-900">Pratinjau Warna Aktif</span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className="px-3 py-1.5 rounded-lg text-white text-xs font-semibold"
                  style={{
                    backgroundColor: sanitizeHexColor(form.temaPrimary, DEFAULT_THEME.primary),
                  }}
                >
                  Tombol Utama
                </span>
                <span
                  className="px-3 py-1.5 rounded-lg text-white text-xs font-semibold"
                  style={{
                    backgroundColor: sanitizeHexColor(form.temaAccent, DEFAULT_THEME.accent),
                  }}
                >
                  Aksen / Hover
                </span>
              </div>
            </div>
            <div
              className="px-4 py-2.5 text-white text-xs flex items-center justify-between"
              style={{
                backgroundColor: sanitizeHexColor(form.temaDark, DEFAULT_THEME.dark),
              }}
            >
              <span className="font-semibold">Footer &amp; Kartu Pimpinan</span>
              <span className="text-white/75 font-mono text-[11px]">
                {sanitizeHexColor(form.temaDark, DEFAULT_THEME.dark)}
              </span>
            </div>
          </div>
        </div>
      </AdminCard>

      <AdminCard
        title="Banner Pengumuman Aktif"
        description="Tampilkan pengumuman penting seperti jadwal PPDB atau libur nasional di bagian atas beranda."
        icon={Megaphone}
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <input
              id="pengumuman-aktif-toggle"
              type="checkbox"
              checked={form.pengumumanAktif}
              onChange={(e) => setForm((p) => ({ ...p, pengumumanAktif: e.target.checked }))}
              className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
            />
            <label htmlFor="pengumuman-aktif-toggle" className="text-sm font-medium text-gray-700">
              Aktifkan banner pengumuman di beranda
            </label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <AdminFormField label="Teks Pengumuman" className="md:col-span-2">
              <AdminInput
                value={form.pengumumanTeks}
                onChange={(v) => setForm((p) => ({ ...p, pengumumanTeks: v }))}
                placeholder="Penerimaan Peserta Didik Baru telah dibuka."
              />
            </AdminFormField>
            <AdminFormField label="Tautan Tujuan">
              <AdminInput
                value={form.pengumumanLink}
                onChange={(v) => setForm((p) => ({ ...p, pengumumanLink: v }))}
                placeholder="/pendaftaran"
              />
            </AdminFormField>
          </div>
        </div>
      </AdminCard>

      <AdminCard
        title="Sambutan Kepala Sekolah"
        description="Pesan pembuka resmi kepala sekolah untuk orang tua, siswa, dan calon pendaftar."
        icon={UserCheck}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <AdminFormField label="Nama Kepala Sekolah">
            <AdminInput
              value={form.kepsekNama}
              onChange={(v) => setForm((p) => ({ ...p, kepsekNama: v }))}
              placeholder="Dr. Ahmad Wijaya, M.Pd."
            />
          </AdminFormField>
          <AdminFormField label="Jabatan">
            <AdminInput
              value={form.kepsekJabatan}
              onChange={(v) => setForm((p) => ({ ...p, kepsekJabatan: v }))}
              placeholder="Kepala Sekolah"
            />
          </AdminFormField>
          <AdminFormField label="Foto Kepala Sekolah (opsional)" className="md:col-span-2">
            <AdminImageInput
              bucket="identitas"
              value={form.kepsekFoto}
              onChange={(v) => setForm((p) => ({ ...p, kepsekFoto: v }))}
              placeholder="https://... atau /images/kepsek.jpg"
            />
          </AdminFormField>
        </div>
        <AdminFormField label="Isi Sambutan">
          <AdminTextarea
            value={form.kepsekSambutan}
            onChange={(v) => setForm((p) => ({ ...p, kepsekSambutan: v }))}
            rows={4}
            placeholder="Tulis sambutan singkat kepala sekolah..."
          />
        </AdminFormField>
      </AdminCard>

      <AdminCard
        title="Agenda & Kalender Akademik"
        description="Jadwal kegiatan penting sekolah sepanjang semester."
        icon={Calendar}
      >
        <div className="space-y-4">
          {form.agenda.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-xl border border-gray-200 bg-gray-50/70 space-y-3"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <AdminFormField label="Judul Agenda" required>
                  <AdminInput
                    value={item.judul}
                    onChange={(v) => updateAgenda(item.id, { judul: v })}
                    required
                    placeholder="Pendaftaran PPDB Gelombang 1"
                  />
                </AdminFormField>
                <AdminFormField label="Waktu / Tanggal" required>
                  <AdminInput
                    value={item.tanggal}
                    onChange={(v) => updateAgenda(item.id, { tanggal: v })}
                    required
                    placeholder="Januari - Maret"
                  />
                </AdminFormField>
                <AdminFormField label="Kategori" required>
                  <AdminInput
                    value={item.kategori}
                    onChange={(v) => updateAgenda(item.id, { kategori: v })}
                    required
                    placeholder="PPDB / Akademik / Kegiatan"
                  />
                </AdminFormField>
              </div>
              <div className="flex flex-col md:flex-row gap-3 items-end">
                <AdminFormField label="Keterangan" className="flex-1 w-full">
                  <AdminInput
                    value={item.keterangan}
                    onChange={(v) => updateAgenda(item.id, { keterangan: v })}
                    placeholder="Deskripsi singkat agenda"
                  />
                </AdminFormField>
                <AdminButton
                  type="button"
                  variant="danger"
                  size="sm"
                  icon={Trash2}
                  onClick={() => removeAgenda(item.id)}
                >
                  Hapus
                </AdminButton>
              </div>
            </div>
          ))}
          <AdminButton type="button" variant="outline" size="sm" icon={Plus} onClick={addAgenda}>
            Tambah Agenda
          </AdminButton>
        </div>
      </AdminCard>

      <AdminCard
        title="Pusat Unduhan Dokumen Publik"
        description="Brosur PPDB, kalender pendidikan, atau tata tertib yang bisa diakses orang tua."
        icon={FileText}
      >
        <div className="space-y-4">
          {form.dokumen.map((doc) => (
            <div
              key={doc.id}
              className="p-4 rounded-xl border border-gray-200 bg-gray-50/70 space-y-3"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <AdminFormField label="Judul Dokumen" required>
                  <AdminInput
                    value={doc.judul}
                    onChange={(v) => updateDokumen(doc.id, { judul: v })}
                    required
                    placeholder="Brosur PPDB Tahun Ajaran Baru"
                  />
                </AdminFormField>
                <AdminFormField label="Kategori" required>
                  <AdminInput
                    value={doc.kategori}
                    onChange={(v) => updateDokumen(doc.id, { kategori: v })}
                    required
                    placeholder="PPDB / Akademik"
                  />
                </AdminFormField>
                <AdminFormField label="Label Format / Ukuran">
                  <AdminInput
                    value={doc.ukuran}
                    onChange={(v) => updateDokumen(doc.id, { ukuran: v })}
                    placeholder="PDF • 1.2 MB"
                  />
                </AdminFormField>
              </div>
              <div className="flex flex-col md:flex-row gap-3 items-end">
                <AdminFormField
                  label="URL Dokumen (diawali / atau https://)"
                  required
                  className="flex-1 w-full"
                >
                  <AdminInput
                    value={doc.url}
                    onChange={(v) => updateDokumen(doc.id, { url: v })}
                    required
                    placeholder="/pendaftaran atau https://..."
                  />
                </AdminFormField>
                <AdminButton
                  type="button"
                  variant="danger"
                  size="sm"
                  icon={Trash2}
                  onClick={() => removeDokumen(doc.id)}
                >
                  Hapus
                </AdminButton>
              </div>
            </div>
          ))}
          <AdminButton type="button" variant="outline" size="sm" icon={Plus} onClick={addDokumen}>
            Tambah Dokumen
          </AdminButton>
        </div>
      </AdminCard>

      <AdminCard
        title="Testimoni Orang Tua & Alumni"
        description="Ulasan nyata dari wali murid atau alumni untuk memperkuat kepercayaan calon pendaftar."
        icon={MessageSquareQuote}
      >
        <div className="space-y-4">
          {form.testimoni.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-xl border border-gray-200 bg-gray-50/70 space-y-3"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <AdminFormField label="Nama" required>
                  <AdminInput
                    value={item.nama}
                    onChange={(v) => updateTestimoni(item.id, { nama: v })}
                    required
                    placeholder="Ratna Kusuma"
                  />
                </AdminFormField>
                <AdminFormField label="Peran / Angkatan" required>
                  <AdminInput
                    value={item.peran}
                    onChange={(v) => updateTestimoni(item.id, { peran: v })}
                    required
                    placeholder="Orang Tua Siswa Kelas XI"
                  />
                </AdminFormField>
              </div>
              <div className="flex flex-col md:flex-row gap-3 items-end">
                <AdminFormField label="Kutipan Testimoni" required className="flex-1 w-full">
                  <AdminTextarea
                    value={item.isi}
                    onChange={(v) => updateTestimoni(item.id, { isi: v })}
                    required
                    rows={2}
                    placeholder="Tulis testimoni singkat..."
                  />
                </AdminFormField>
                <AdminButton
                  type="button"
                  variant="danger"
                  size="sm"
                  icon={Trash2}
                  onClick={() => removeTestimoni(item.id)}
                >
                  Hapus
                </AdminButton>
              </div>
            </div>
          ))}
          <AdminButton type="button" variant="outline" size="sm" icon={Plus} onClick={addTestimoni}>
            Tambah Testimoni
          </AdminButton>
        </div>
      </AdminCard>

      <AdminCard
        title="Susunan Struktur Organisasi Sekolah"
        description="Seret dan lepas kartu langsung di bagan untuk mengatur hirarki atau urutan — garis dan tata letak merapikan sendiri secara otomatis."
        icon={Network}
      >
        <AdminStrukturEditor
          nodes={form.struktur}
          guruList={guruList}
          syncingGuru={syncingGuru}
          onChange={(nextNodes) => setForm((prev) => ({ ...prev, struktur: nextNodes }))}
          onSyncFromGuru={() => {
            void syncStrukturFromGuru()
          }}
        />
      </AdminCard>

      <div className="flex justify-end">
        <AdminButton type="submit" loading={saving} icon={Save} size="lg">
          Simpan Identitas Sekolah
        </AdminButton>
      </div>
    </form>
  )
}
