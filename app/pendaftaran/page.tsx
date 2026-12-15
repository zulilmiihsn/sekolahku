'use client'

import { CheckCircle, FileText, GraduationCap, User } from 'lucide-react'
import { type ChangeEvent, type FormEvent, useState } from 'react'
import AnimasiHalaman from '../../components/AnimasiHalaman'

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

export default function Pendaftaran() {
  const [formData, setFormData] = useState(INITIAL_FORM)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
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
      setIsSubmitted(true)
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

  if (isSubmitted) {
    return (
      <AnimasiHalaman>
        <div className="max-w-2xl mx-auto py-24 px-4 min-h-[100dvh] flex flex-col justify-center">
          <div className="bg-white/90 rounded-2xl shadow-lg p-8 text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-green-600" aria-hidden="true" />
            </div>
            <h1 className="text-3xl font-bold text-primary mb-4">Pendaftaran Berhasil!</h1>
            <p className="text-gray-600 mb-6">
              Terima kasih telah mendaftar. Tim kami akan segera menghubungi Anda untuk proses
              selanjutnya.
            </p>
            <div className="bg-blue-50 rounded-lg p-4 mb-6 text-left">
              <h2 className="font-semibold text-blue-800 mb-2">Langkah Selanjutnya:</h2>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Tim kami akan menghubungi Anda dalam 1-2 hari kerja</li>
                <li>• Siapkan dokumen yang diperlukan</li>
                <li>• Lakukan tes masuk sesuai jadwal yang diberikan</li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsSubmitted(false)
                setFormData(INITIAL_FORM)
              }}
              className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-accent active:scale-[0.98] transition-all"
            >
              Daftar Lagi
            </button>
          </div>
        </div>
      </AnimasiHalaman>
    )
  }

  const currentYear = new Date().getFullYear()
  const inputClass =
    'w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent'

  return (
    <AnimasiHalaman>
      <div className="max-w-4xl mx-auto py-16 px-4 min-h-[100dvh]">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-primary mb-4">Pendaftaran Siswa Baru</h1>
          <p className="text-gray-600 text-lg">
            Tahun Ajaran {currentYear}/{currentYear + 1}
          </p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm"
          >
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white/90 rounded-2xl shadow-lg p-8 space-y-8">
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
                <label htmlFor="telepon" className="block text-sm font-medium text-gray-700 mb-2">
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
                <label htmlFor="alamat" className="block text-sm font-medium text-gray-700 mb-2">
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
      </div>
    </AnimasiHalaman>
  )
}
