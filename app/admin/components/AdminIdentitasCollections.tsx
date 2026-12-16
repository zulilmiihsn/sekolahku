'use client'

import { Calendar, FileText, MessageSquareQuote, Plus, Trash2 } from 'lucide-react'
import type { AgendaItem, DokumenPublikItem, TestimoniItem } from '../../utils/defaults'
import { AdminButton, AdminCard, AdminFormField, AdminInput, AdminTextarea } from './KomponenForm'

function generateItemId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

interface AdminIdentitasCollectionsProps {
  agenda: AgendaItem[]
  dokumen: DokumenPublikItem[]
  testimoni: TestimoniItem[]
  onChangeAgenda: (next: AgendaItem[]) => void
  onChangeDokumen: (next: DokumenPublikItem[]) => void
  onChangeTestimoni: (next: TestimoniItem[]) => void
}

export default function AdminIdentitasCollections({
  agenda,
  dokumen,
  testimoni,
  onChangeAgenda,
  onChangeDokumen,
  onChangeTestimoni,
}: AdminIdentitasCollectionsProps) {
  const updateAgenda = (id: string, patch: Partial<AgendaItem>) => {
    onChangeAgenda(agenda.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }

  const addAgenda = () => {
    onChangeAgenda([
      ...agenda,
      {
        id: generateItemId('ag'),
        judul: '',
        tanggal: '',
        kategori: 'Akademik',
        keterangan: '',
      },
    ])
  }

  const removeAgenda = (id: string) => {
    onChangeAgenda(agenda.filter((item) => item.id !== id))
  }

  const updateDokumen = (id: string, patch: Partial<DokumenPublikItem>) => {
    onChangeDokumen(dokumen.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }

  const addDokumen = () => {
    onChangeDokumen([
      ...dokumen,
      {
        id: generateItemId('doc'),
        judul: '',
        kategori: 'Umum',
        ukuran: 'PDF',
        url: '/',
      },
    ])
  }

  const removeDokumen = (id: string) => {
    onChangeDokumen(dokumen.filter((item) => item.id !== id))
  }

  const updateTestimoni = (id: string, patch: Partial<TestimoniItem>) => {
    onChangeTestimoni(testimoni.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }

  const addTestimoni = () => {
    onChangeTestimoni([
      ...testimoni,
      {
        id: generateItemId('testi'),
        nama: '',
        peran: '',
        isi: '',
      },
    ])
  }

  const removeTestimoni = (id: string) => {
    onChangeTestimoni(testimoni.filter((item) => item.id !== id))
  }

  return (
    <>
      <AdminCard
        title="Agenda & Kalender Akademik"
        description="Jadwal kegiatan penting sekolah sepanjang semester."
        icon={Calendar}
      >
        <div className="space-y-4">
          {agenda.map((item) => (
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
          {dokumen.map((doc) => (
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
          {testimoni.map((item) => (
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
    </>
  )
}
