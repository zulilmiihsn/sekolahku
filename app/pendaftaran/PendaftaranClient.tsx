'use client'

import { CheckCircle, FileText, GraduationCap, Printer, Search, User } from 'lucide-react'
import Link from 'next/link'
import { type ChangeEvent, type FormEvent, useState } from 'react'
import AnimasiHalaman from '../../components/AnimasiHalaman'
import SchoolLetterhead, {
  type LetterheadIdentity,
  type LetterheadKontak,
} from '../../components/SchoolLetterhead'

const INITIAL_FORM = {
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

interface CekResult {
  kode: string
  namaLengkap: string
  status: string
  tanggalDaftar: string
}

interface PendaftaranClientProps {
  siteName?: string
  identitas?: LetterheadIdentity
  kontak?: LetterheadKontak
}

const STATUS_LABELS: Record<string, string> = {
  pending: 'Menunggu Verifikasi',
  diproses: 'Sedang Diproses',
  diterima: 'Diterima',
  ditolak: 'Belum Diterima',
}

function formatStatusLabel(status: string): string {
  return STATUS_LABELS[status.toLowerCase()] || status
}

export default function PendaftaranClient({
  siteName = 'Sekolah',
  identitas,
  kontak,
}: PendaftaranClientProps) {
  const [activeMode, setActiveMode] = useState<'daftar' | 'cek'>('daftar')
  const [formData, setFormData] = useState(INITIAL_FORM)
  const [consentAccepted, setConsentAccepted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [kodePendaftaran, setKodePendaftaran] = useState('')
  const [submittedAt, setSubmittedAt] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const [cekKode, setCekKode] = useState('')
  const [cekEmail, setCekEmail] = useState('')
  const [cekLoading, setCekLoading] = useState(false)
  const [cekError, setCekError] = useState('')
  const [cekResult, setCekResult] = useState<CekResult | null>(null)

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
      setSubmittedAt(
        new Date().toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })
      )
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal mengirim pendaftaran.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCekStatus = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setCekLoading(true)
    setCekError('')
    setCekResult(null)
    try {
      const res = await fetch('/api/pendaftaran/cek', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kode: cekKode, email: cekEmail }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(json.error || 'Gagal memeriksa status pendaftaran.')
      }
      setCekResult(json as CekResult)
    } catch (err) {
      setCekError(err instanceof Error ? err.message : 'Gagal memeriksa status.')
    } finally {
      setCekLoading(false)
    }
  }

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const currentYear = new Date().getFullYear()

  if (kodePendaftaran) {
    return (
      <AnimasiHalaman>
        <div className="max-w-3xl mx-auto py-12 sm:py-16 px-4 min-h-[100dvh] print:max-w-none print:p-0 print:min-h-0">
          {/* Screen confirmation banner */}
          <div className="no-print flex items-center gap-3 p-4 mb-6 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
            <CheckCircle className="w-6 h-6 text-emerald-600 flex-shrink-0" aria-hidden="true" />
            <div className="text-sm">
              <p className="font-bold">Pendaftaran Berhasil Tercatat</p>
              <p className="text-emerald-800">
                Simpan atau cetak bukti pendaftaran resmi di bawah ini sebagai arsip verifikasi
                PPDB.
              </p>
            </div>
          </div>

          {/* Printable Official PPDB Registration Receipt */}
          <article className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 border border-slate-200 print:shadow-none print:border-0 print:p-0 space-y-6">
            <SchoolLetterhead
              siteName={siteName}
              identitas={identitas}
              kontak={kontak}
              documentTitle="Bukti Pendaftaran Peserta Didik Baru (PPDB)"
              documentSubtitle={`Tahun Ajaran ${currentYear}/${currentYear + 1}`}
            />

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Nomor Registrasi PPDB
                </p>
                <p className="font-mono text-2xl font-extrabold text-brand-dark tracking-wider mt-0.5">
                  {kodePendaftaran}
                </p>
              </div>
              <div className="sm:text-right">
                <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary">
                  Menunggu Verifikasi
                </span>
                <p className="text-xs text-slate-500 mt-1">Tanggal Daftar: {submittedAt}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-sm border-y border-slate-200 py-5">
              <div>
                <p className="text-xs text-slate-500">Nama Calon Siswa</p>
                <p className="font-semibold text-slate-900">{formData.namaLengkap}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Tanggal Lahir</p>
                <p className="font-semibold text-slate-900">
                  {formData.tanggalLahir
                    ? new Date(formData.tanggalLahir).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })
                    : '-'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Asal Sekolah</p>
                <p className="font-semibold text-slate-900">{formData.asalSekolah || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Email / Telepon Siswa</p>
                <p className="font-semibold text-slate-900">
                  {formData.email} · {formData.telepon}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Nama Orang Tua / Wali</p>
                <p className="font-semibold text-slate-900">{formData.namaOrangTua || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Telepon Orang Tua / Wali</p>
                <p className="font-semibold text-slate-900">{formData.teleponOrangTua || '-'}</p>
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl p-4 text-left border border-slate-200/80">
              <h3 className="font-semibold text-slate-900 mb-1.5 text-xs uppercase tracking-wider">
                Langkah Selanjutnya
              </h3>
              <ul className="text-xs sm:text-sm text-slate-700 space-y-1">
                <li>
                  1. Simpan bukti pendaftaran ini beserta email yang digunakan saat mendaftar.
                </li>
                <li>
                  2. Panitia PPDB akan menghubungi Anda dalam 1–2 hari kerja untuk jadwal verifikasi
                  berkas.
                </li>
                <li>3. Pantau status penerimaan kapan saja melalui menu Cek Status PPDB.</li>
              </ul>
            </div>

            <footer className="hidden print:flex items-end justify-between pt-6 text-xs text-slate-600">
              <div>
                <p className="font-semibold text-slate-800">Panitia PPDB {siteName}</p>
                <p>Dokumen sah dicetak dari portal PPDB online pada {submittedAt}</p>
              </div>
              <div className="text-center min-w-[180px]">
                <p>Orang Tua / Calon Siswa</p>
                <div className="h-12" aria-hidden="true" />
                <p className="font-semibold text-slate-900 border-b border-slate-600 pb-0.5">
                  {formData.namaLengkap}
                </p>
              </div>
            </footer>
          </article>

          <div className="no-print flex flex-wrap justify-center gap-3 mt-6">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-5 py-3 bg-brand-dark text-white rounded-xl hover:bg-primary active:scale-[0.98] transition-all text-sm font-semibold"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              Cetak / Simpan PDF
            </button>
            <button
              type="button"
              onClick={() => {
                setCekKode(kodePendaftaran)
                setCekEmail(formData.email)
                setKodePendaftaran('')
                setActiveMode('cek')
              }}
              className="px-5 py-3 bg-primary text-white rounded-xl hover:bg-accent active:scale-[0.98] transition-all text-sm font-semibold"
            >
              Cek Status Sekarang
            </button>
            <button
              type="button"
              onClick={() => {
                setKodePendaftaran('')
                setFormData(INITIAL_FORM)
                setConsentAccepted(false)
              }}
              className="px-5 py-3 border border-slate-300 bg-white text-slate-700 rounded-xl hover:bg-slate-50 text-sm font-semibold"
            >
              Daftar Lagi
            </button>
          </div>
        </div>
      </AnimasiHalaman>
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
          <div className="max-w-xl mx-auto bg-white/95 rounded-2xl shadow-lg p-8 border border-gray-100 space-y-6 print:max-w-none print:shadow-none print:border-0 print:p-0">
            <div className="no-print">
              <h2 className="text-xl font-bold text-primary mb-1">Cek Status PPDB</h2>
              <p className="text-sm text-gray-600">
                Masukkan nomor registrasi dan email yang Anda gunakan saat mendaftar.
              </p>
            </div>
            <form onSubmit={handleCekStatus} className="no-print space-y-4">
              <div>
                <label htmlFor="cekKode" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Nomor Registrasi *
                </label>
                <input
                  id="cekKode"
                  type="text"
                  value={cekKode}
                  onChange={(e) => setCekKode(e.target.value)}
                  required
                  placeholder={`PPDB-${currentYear}-0001`}
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="cekEmail"
                  className="block text-sm font-medium text-gray-700 mb-1.5"
                >
                  Email Terdaftar *
                </label>
                <input
                  id="cekEmail"
                  type="email"
                  value={cekEmail}
                  onChange={(e) => setCekEmail(e.target.value)}
                  required
                  placeholder="contoh@email.com"
                  className={inputClass}
                />
              </div>
              {cekError && (
                <div role="alert" className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">
                  {cekError}
                </div>
              )}
              <button
                type="submit"
                disabled={cekLoading}
                className="w-full py-3 bg-primary text-white rounded-lg font-semibold hover:bg-accent active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
                {cekLoading ? 'Memeriksa...' : 'Periksa Status'}
              </button>
            </form>

            {cekResult && (
              <article className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4 print:bg-white print:border-0 print:p-0">
                <SchoolLetterhead
                  siteName={siteName}
                  identitas={identitas}
                  kontak={kontak}
                  documentTitle="Bukti Status Pendaftaran PPDB"
                  documentSubtitle={`Tahun Ajaran ${currentYear}/${currentYear + 1}`}
                  className="hidden print:block"
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm sm:text-base font-extrabold text-brand-dark">
                    {cekResult.kode}
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary">
                    {formatStatusLabel(cekResult.status)}
                  </span>
                </div>
                <div className="space-y-1 text-sm">
                  <p className="font-bold text-slate-900">{cekResult.namaLengkap}</p>
                  <p className="text-xs text-slate-500">
                    Terdaftar pada{' '}
                    {new Date(cekResult.tanggalDaftar).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </p>
                </div>
                <div className="no-print pt-2 border-t border-slate-200/80 flex justify-end">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-dark text-white hover:bg-primary text-xs font-semibold transition-colors active:scale-[0.98]"
                  >
                    <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                    Cetak / Simpan PDF
                  </button>
                </div>
                <p className="hidden print:block text-xs text-slate-500 pt-4 border-t border-slate-200">
                  Dicetak dari portal resmi {siteName} pada{' '}
                  {new Date().toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                  .
                </p>
              </article>
            )}
          </div>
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
              className="bg-white/95 rounded-2xl shadow-lg p-8 space-y-8"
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
