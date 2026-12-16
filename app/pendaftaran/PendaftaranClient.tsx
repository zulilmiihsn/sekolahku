'use client'

import { FileText, GraduationCap, User } from 'lucide-react'
import Link from 'next/link'
import { type ChangeEvent, type FormEvent, useState } from 'react'
import AnimasiHalaman from '../../components/AnimasiHalaman'
import type { LetterheadIdentity, LetterheadKontak } from '../../components/SchoolLetterhead'
import { formatDateID } from '../utils/urlHelpers'
import PendaftaranReceipt, { type PendaftaranFormData } from './PendaftaranReceipt'
import PendaftaranStatusCheck from './PendaftaranStatusCheck'

const INITIAL_FORM: PendaftaranFormData = {
  namaLengkap: '',
  email: '',
  telepon: '',
  alamat: '',
  tanggalLahir: '',
  asalSekolah: '',
  namaOrangTua: '',
  teleponOrangTua: '',
  pekerjaanOrangTua: '',
  alamatOrangTua: '',
}

interface PendaftaranClientProps {
  siteName?: string
  identitas?: LetterheadIdentity
  kontak?: LetterheadKontak
  academicYear?: number
}

export default function PendaftaranClient({
  siteName = 'Sekolah',
  identitas,
  kontak,
  academicYear,
}: PendaftaranClientProps) {
  const [activeMode, setActiveMode] = useState<'daftar' | 'cek'>('daftar')
  const [formData, setFormData] = useState<PendaftaranFormData>(INITIAL_FORM)
  const [consentAccepted, setConsentAccepted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [kodePendaftaran, setKodePendaftaran] = useState('')
  const [submittedAt, setSubmittedAt] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [prefillCek, setPrefillCek] = useState({ kode: '', email: '' })

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!consentAccepted) {
      setErrorMessage('Mohon centang persetujuan kebijakan privasi data PPDB terlebih dahulu.')
      return
    }
    setIsSubmitting(true)
    setErrorMessage('')

    try {
      const res = await fetch('/api/pendaftaran', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(json.error || 'Gagal mengirim pendaftaran. Silakan coba lagi.')
      }
      setKodePendaftaran(json.kodePendaftaran || 'PPDB-TERCATAT')
      setSubmittedAt(formatDateID(new Date()))
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal mengirim pendaftaran.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const currentYear = academicYear ?? 2026

  if (kodePendaftaran) {
    return (
      <PendaftaranReceipt
        kodePendaftaran={kodePendaftaran}
        submittedAt={submittedAt}
        formData={formData}
        siteName={siteName}
        identitas={identitas}
        kontak={kontak}
        academicYear={currentYear}
        onCheckStatus={() => {
          setPrefillCek({ kode: kodePendaftaran, email: formData.email })
          setKodePendaftaran('')
          setActiveMode('cek')
        }}
        onReset={() => {
          setKodePendaftaran('')
          setFormData(INITIAL_FORM)
          setConsentAccepted(false)
        }}
      />
    )
  }

  const inputClass =
    'w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent'

  return (
    <AnimasiHalaman>
      <div className="max-w-4xl mx-auto py-16 px-4 min-h-[100dvh] print:max-w-none print:p-0 print:min-h-0">
        <div className="no-print text-center mb-10">
          <h1 className="text-4xl font-extrabold text-primary mb-3">Pendaftaran Siswa Baru</h1>
          <p className="text-gray-600 text-lg">
            Tahun Ajaran {currentYear}/{currentYear + 1}
          </p>
          <div className="inline-flex rounded-xl bg-gray-100 p-1 mt-6">
            <button
              type="button"
              onClick={() => setActiveMode('daftar')}
              className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeMode === 'daftar'
                  ? 'bg-white text-primary shadow-sm'
                  : 'text-gray-600 hover:text-primary'
              }`}
            >
              Formulir PPDB
            </button>
            <button
              type="button"
              onClick={() => setActiveMode('cek')}
              className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeMode === 'cek'
                  ? 'bg-white text-primary shadow-sm'
                  : 'text-gray-600 hover:text-primary'
              }`}
            >
              Cek Status Pendaftaran
            </button>
          </div>
        </div>

        {activeMode === 'cek' ? (
          <PendaftaranStatusCheck
            initialKode={prefillCek.kode}
            initialEmail={prefillCek.email}
            siteName={siteName}
            identitas={identitas}
            kontak={kontak}
            academicYear={currentYear}
            inputClass={inputClass}
          />
        ) : (
          <>
            {errorMessage && (
              <div
                role="alert"
                className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm"
              >
                {errorMessage}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="bg-white/95 rounded-2xl shadow-lg p-5 sm:p-8 space-y-8"
            >
              <div>
                <h2 className="text-2xl font-bold text-primary mb-6 flex items-center gap-3">
                  <User className="w-6 h-6" aria-hidden="true" />
                  Data Siswa
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="namaLengkap"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Nama Lengkap *
                    </label>
                    <input
                      id="namaLengkap"
                      type="text"
                      name="namaLengkap"
                      value={formData.namaLengkap}
                      onChange={handleInputChange}
                      required
                      className={inputClass}
                      placeholder="Masukkan nama lengkap"
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                      Email *
                    </label>
                    <input
                      id="email"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className={inputClass}
                      placeholder="contoh@email.com"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="telepon"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Nomor Telepon *
                    </label>
                    <input
                      id="telepon"
                      type="tel"
                      name="telepon"
                      value={formData.telepon}
                      onChange={handleInputChange}
                      required
                      className={inputClass}
                      placeholder="08xxxxxxxxxx"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="tanggalLahir"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Tanggal Lahir *
                    </label>
                    <input
                      id="tanggalLahir"
                      type="date"
                      name="tanggalLahir"
                      value={formData.tanggalLahir}
                      onChange={handleInputChange}
                      required
                      className={inputClass}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label
                      htmlFor="alamat"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Alamat Lengkap *
                    </label>
                    <textarea
                      id="alamat"
                      name="alamat"
                      value={formData.alamat}
                      onChange={handleInputChange}
                      required
                      rows={3}
                      className={inputClass}
                      placeholder="Masukkan alamat lengkap"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="asalSekolah"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Asal Sekolah
                    </label>
                    <input
                      id="asalSekolah"
                      type="text"
                      name="asalSekolah"
                      value={formData.asalSekolah}
                      onChange={handleInputChange}
                      className={inputClass}
                      placeholder="Nama sekolah sebelumnya"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-primary mb-6 flex items-center gap-3">
                  <User className="w-6 h-6" aria-hidden="true" />
                  Data Orang Tua/Wali
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="namaOrangTua"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Nama Orang Tua/Wali *
                    </label>
                    <input
                      id="namaOrangTua"
                      type="text"
                      name="namaOrangTua"
                      value={formData.namaOrangTua}
                      onChange={handleInputChange}
                      required
                      className={inputClass}
                      placeholder="Nama lengkap orang tua/wali"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="teleponOrangTua"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Nomor Telepon Orang Tua *
                    </label>
                    <input
                      id="teleponOrangTua"
                      type="tel"
                      name="teleponOrangTua"
                      value={formData.teleponOrangTua}
                      onChange={handleInputChange}
                      required
                      className={inputClass}
                      placeholder="08xxxxxxxxxx"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="pekerjaanOrangTua"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Pekerjaan Orang Tua
                    </label>
                    <input
                      id="pekerjaanOrangTua"
                      type="text"
                      name="pekerjaanOrangTua"
                      value={formData.pekerjaanOrangTua}
                      onChange={handleInputChange}
                      className={inputClass}
                      placeholder="Pekerjaan orang tua/wali"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label
                      htmlFor="alamatOrangTua"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Alamat Orang Tua
                    </label>
                    <textarea
                      id="alamatOrangTua"
                      name="alamatOrangTua"
                      value={formData.alamatOrangTua}
                      onChange={handleInputChange}
                      rows={3}
                      className={inputClass}
                      placeholder="Alamat orang tua/wali"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 rounded-lg p-6">
                <h3 className="font-semibold text-blue-800 mb-3 flex items-center gap-2">
                  <FileText className="w-5 h-5" aria-hidden="true" />
                  Informasi Pendaftaran
                </h3>
                <ul className="text-sm text-blue-700 space-y-2">
                  <li>• Pendaftaran dibuka mulai Januari - Maret</li>
                  <li>• Tes masuk dilaksanakan pada bulan April</li>
                  <li>• Pengumuman hasil tes masuk pada bulan Mei</li>
                  <li>• Daftar ulang dilaksanakan pada bulan Juni</li>
                </ul>
              </div>

              <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <input
                  id="consentPrivasi"
                  type="checkbox"
                  checked={consentAccepted}
                  onChange={(e) => setConsentAccepted(e.target.checked)}
                  required
                  className="mt-1 w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary"
                />
                <label htmlFor="consentPrivasi" className="text-sm text-slate-700 leading-relaxed">
                  Saya menyatakan data yang diisi benar dan menyetujui pengolahan data pribadi calon
                  peserta didik serta orang tua/wali untuk keperluan seleksi PPDB sesuai{' '}
                  <Link href="/privasi" className="text-primary font-semibold hover:underline">
                    Kebijakan Privasi Sekolah
                  </Link>
                  .
                </label>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full px-6 py-4 bg-primary text-white font-semibold rounded-lg shadow-lg hover:bg-accent active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Mengirim Pendaftaran...
                  </>
                ) : (
                  <>
                    <GraduationCap className="w-5 h-5" aria-hidden="true" />
                    Daftar Sekarang
                  </>
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </AnimasiHalaman>
  )
}
