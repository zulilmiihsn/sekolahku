'use client'

import {
  Image as ImageIcon,
  Megaphone,
  Network,
  Palette,
  Save,
  ShieldCheck,
  UserCheck,
} from 'lucide-react'
import { type FormEvent, useCallback, useEffect, useState } from 'react'
import { LoadingSpinner } from '../../../components/LoadingSpinner'
import { DEFAULT_IDENTITAS_SEKOLAH, type IdentitasSekolah } from '../../utils/defaults'
import { logError } from '../../utils/logger'
import { buildStrukturFromGuru, type GuruLike } from '../../utils/strukturHelpers'
import { resolveThemeCssVars } from '../../utils/themeHelpers'
import { adminFetch, adminJsonInit } from '../utils/adminApi'
import AdminHeroBerandaEditor from './AdminHeroBerandaEditor'
import AdminIdentitasCollections from './AdminIdentitasCollections'
import AdminImageInput from './AdminImageInput'
import AdminStrukturEditor from './AdminStrukturEditor'
import AdminThemePicker from './AdminThemePicker'
import { AdminButton, AdminCard, AdminFormField, AdminInput, AdminTextarea } from './KomponenForm'
import { AdminAlert } from './KomponenUi'

interface AdminIdentitasProps {
  siteName?: string
}

export default function AdminIdentitas({ siteName = 'Sekolah Modern' }: AdminIdentitasProps) {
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
        berandaPilar:
          Array.isArray(data.berandaPilar) && data.berandaPilar.length > 0
            ? data.berandaPilar
            : DEFAULT_IDENTITAS_SEKOLAH.berandaPilar,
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

      <AdminHeroBerandaEditor
        form={form}
        siteName={siteName}
        onChange={(patch) => setForm((p) => ({ ...p, ...patch }))}
      />

      <AdminCard
        title="Warna Tema Website (Custom Bebas)"
        description="Pilih preset siap pakai atau tentukan warna heksadesimal bebas sesuai identitas sekolah. Berlaku di seluruh halaman publik, Footer, Kop Dokumen PDF, dan Portal Admin."
        icon={Palette}
      >
        <AdminThemePicker
          temaPrimary={form.temaPrimary}
          temaAccent={form.temaAccent}
          temaDark={form.temaDark}
          petaGaya={form.petaGaya}
          onChange={(patch) => setForm((p) => ({ ...p, ...patch }))}
        />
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

      <AdminIdentitasCollections
        agenda={form.agenda}
        dokumen={form.dokumen}
        testimoni={form.testimoni}
        onChangeAgenda={(agenda) => setForm((p) => ({ ...p, agenda }))}
        onChangeDokumen={(dokumen) => setForm((p) => ({ ...p, dokumen }))}
        onChangeTestimoni={(testimoni) => setForm((p) => ({ ...p, testimoni }))}
      />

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
