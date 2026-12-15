'use client'

import { Check, MapPin, Save, School, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { SkeletonLoader } from '../../../components/LoadingSpinner'
import { logError } from '../../utils/logger'
import { adminFetch, adminJsonInit } from '../utils/adminApi'
import { AdminButton, AdminCard, AdminFormField, AdminInput, AdminTextarea } from './KomponenForm'
import { AdminAlert } from './KomponenUi'
import { ProfilStatField } from './ProfilStatField'

export default function AdminProfil() {
  const [siteName, setSiteName] = useState('')
  const [deskripsi, setDeskripsi] = useState('')
  const [jumlahSiswa, setJumlahSiswa] = useState(0)
  const [jumlahGuru, setJumlahGuru] = useState(0)
  const [jumlahStaff, setJumlahStaff] = useState(0)
  const [alamat, setAlamat] = useState('')
  const [email, setEmail] = useState('')
  const [telepon, setTelepon] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<Record<string, boolean>>({})
  const [message, setMessage] = useState('')
  const [savedFields, setSavedFields] = useState<Set<string>>(new Set())

  useEffect(() => {
    let active = true
    const fetchAll = async () => {
      try {
        const [siteNameRes, deskripsiRes, siswaRes, guruRes, staffRes, kontakRes] =
          await Promise.all([
            adminFetch<{ site_name?: string }>('/api/pengaturan/nama-situs'),
            adminFetch<{ deskripsi?: string }>('/api/pengaturan/deskripsi'),
            adminFetch<{ jumlah_siswa?: number }>('/api/pengaturan/jumlah-siswa'),
            adminFetch<{ jumlah_guru?: number }>('/api/pengaturan/jumlah-guru'),
            adminFetch<{ jumlah_staff?: number }>('/api/pengaturan/jumlah-staff'),
            adminFetch<{ alamat?: string; email?: string; telepon?: string }>(
              '/api/pengaturan/kontak'
            ),
          ])

        if (!active) return
        setSiteName(siteNameRes.site_name || 'Sekolah Modern')
        setDeskripsi(deskripsiRes.deskripsi || '')
        setJumlahSiswa(Number(siswaRes.jumlah_siswa) || 0)
        setJumlahGuru(Number(guruRes.jumlah_guru) || 0)
        setJumlahStaff(Number(staffRes.jumlah_staff) || 0)
        setAlamat(kontakRes.alamat || '')
        setEmail(kontakRes.email || '')
        setTelepon(kontakRes.telepon || '')
      } catch (error) {
        logError(
          'Error fetching profil',
          error instanceof Error ? error.message : String(error),
          'ADMIN'
        )
        if (active) setMessage('Gagal memuat data profil')
      } finally {
        if (active) setLoading(false)
      }
    }
    void fetchAll()
    return () => {
      active = false
    }
  }, [])

  const handleSave = async (field: string, value: string | number | null) => {
    setSaving((prev) => ({ ...prev, [field]: true }))
    setMessage('')

    try {
      const requests: Record<string, { endpoint: string; method: 'PUT' | 'POST'; body: unknown }> =
        {
          siteName: {
            endpoint: '/api/pengaturan/nama-situs',
            method: 'PUT',
            body: { site_name: String(value ?? '').trim() },
          },
          deskripsi: {
            endpoint: '/api/pengaturan/deskripsi',
            method: 'PUT',
            body: { deskripsi: String(value ?? '').trim() },
          },
          jumlahSiswa: {
            endpoint: '/api/pengaturan/jumlah-siswa',
            method: 'PUT',
            body: { jumlah_siswa: Number(value) || 0 },
          },
          jumlahGuru: {
            endpoint: '/api/pengaturan/jumlah-guru',
            method: 'PUT',
            body: { jumlah_guru: Number(value) || 0 },
          },
          jumlahStaff: {
            endpoint: '/api/pengaturan/jumlah-staff',
            method: 'PUT',
            body: { jumlah_staff: Number(value) || 0 },
          },
          kontak: {
            endpoint: '/api/pengaturan/kontak',
            method: 'POST',
            body: { alamat: alamat.trim(), email: email.trim(), telepon: telepon.trim() },
          },
        }

      const target = requests[field]
      if (!target) throw new Error('Field tidak valid')

      await adminFetch(
        target.endpoint,
        adminJsonInit(target.method, target.body),
        'Terjadi kesalahan'
      )

      setMessage(`${field} berhasil disimpan!`)
      setSavedFields((prev) => new Set([...prev, field]))
    } catch (error) {
      logError(
        `Error saving profil field ${field}`,
        error instanceof Error ? error.message : String(error),
        'ADMIN'
      )
      setMessage(
        error instanceof Error
          ? `Gagal menyimpan ${field}: ${error.message}`
          : `Terjadi kesalahan saat menyimpan ${field}`
      )
    } finally {
      setSaving((prev) => ({ ...prev, [field]: false }))
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <AdminCard title="Informasi Dasar" description="Memuat profil sekolah..." icon={School}>
          <SkeletonLoader lines={4} />
        </AdminCard>
      </div>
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
        title="Informasi Dasar"
        description="Kelola nama sekolah dan deskripsi singkat"
        icon={School}
      >
        <div className="space-y-6">
          <AdminFormField label="Nama Sekolah" required>
            <div className="flex items-center gap-3">
              <AdminInput
                value={siteName}
                onChange={setSiteName}
                placeholder="Masukkan nama sekolah"
                className="flex-1"
              />
              <AdminButton
                onClick={() => handleSave('siteName', siteName)}
                disabled={saving.siteName || !siteName.trim()}
                loading={saving.siteName}
                size="sm"
                variant="outline"
              >
                {savedFields.has('siteName') ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
              </AdminButton>
            </div>
          </AdminFormField>

          <AdminFormField label="Deskripsi Singkat" required>
            <div className="space-y-3">
              <AdminTextarea
                value={deskripsi}
                onChange={setDeskripsi}
                placeholder="Deskripsi singkat tentang sekolah"
                rows={4}
              />
              <div className="flex justify-end">
                <AdminButton
                  onClick={() => handleSave('deskripsi', deskripsi)}
                  disabled={saving.deskripsi || !deskripsi.trim()}
                  loading={saving.deskripsi}
                  size="sm"
                  variant="outline"
                >
                  {savedFields.has('deskripsi') ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                </AdminButton>
              </div>
            </div>
          </AdminFormField>
        </div>
      </AdminCard>

      <AdminCard
        title="Statistik Sekolah"
        description="Kelola jumlah siswa, guru, dan staff"
        icon={Users}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <ProfilStatField
            label="Jumlah Siswa"
            value={jumlahSiswa}
            saving={saving.jumlahSiswa}
            saved={savedFields.has('jumlahSiswa')}
            onChange={setJumlahSiswa}
            onSave={() => handleSave('jumlahSiswa', jumlahSiswa)}
          />
          <ProfilStatField
            label="Jumlah Guru"
            value={jumlahGuru}
            saving={saving.jumlahGuru}
            saved={savedFields.has('jumlahGuru')}
            onChange={setJumlahGuru}
            onSave={() => handleSave('jumlahGuru', jumlahGuru)}
          />
          <ProfilStatField
            label="Jumlah Staff"
            value={jumlahStaff}
            saving={saving.jumlahStaff}
            saved={savedFields.has('jumlahStaff')}
            onChange={setJumlahStaff}
            onSave={() => handleSave('jumlahStaff', jumlahStaff)}
          />
        </div>
      </AdminCard>

      <AdminCard
        title="Ringkasan Kontak"
        description="Edit cepat alamat, email, dan telepon tanpa mengubah koordinat peta"
        icon={MapPin}
      >
        <div className="space-y-4">
          <AdminFormField label="Alamat">
            <AdminTextarea value={alamat} onChange={setAlamat} rows={2} />
          </AdminFormField>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminFormField label="Email">
              <AdminInput type="email" value={email} onChange={setEmail} />
            </AdminFormField>
            <AdminFormField label="Telepon">
              <AdminInput type="tel" value={telepon} onChange={setTelepon} />
            </AdminFormField>
          </div>
          <div className="flex justify-end">
            <AdminButton
              onClick={() => handleSave('kontak', null)}
              loading={saving.kontak}
              icon={savedFields.has('kontak') ? Check : Save}
            >
              Simpan Kontak
            </AdminButton>
          </div>
        </div>
      </AdminCard>
    </div>
  )
}
