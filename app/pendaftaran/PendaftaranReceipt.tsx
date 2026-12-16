'use client'

import { CheckCircle, Printer } from 'lucide-react'
import AnimasiHalaman from '../../components/AnimasiHalaman'
import SchoolLetterhead, {
  type LetterheadIdentity,
  type LetterheadKontak,
} from '../../components/SchoolLetterhead'
import { formatDateID } from '../utils/urlHelpers'

export interface PendaftaranFormData {
  namaLengkap: string
  email: string
  telepon: string
  alamat: string
  tanggalLahir: string
  asalSekolah: string
  namaOrangTua: string
  teleponOrangTua: string
  pekerjaanOrangTua: string
  alamatOrangTua: string
}

interface PendaftaranReceiptProps {
  kodePendaftaran: string
  submittedAt: string
  formData: PendaftaranFormData
  siteName: string
  identitas?: LetterheadIdentity
  kontak?: LetterheadKontak
  academicYear: number
  onCheckStatus: () => void
  onReset: () => void
}

export default function PendaftaranReceipt({
  kodePendaftaran,
  submittedAt,
  formData,
  siteName,
  identitas,
  kontak,
  academicYear,
  onCheckStatus,
  onReset,
}: PendaftaranReceiptProps) {
  return (
    <AnimasiHalaman>
      <div className="max-w-3xl mx-auto py-12 sm:py-16 px-4 min-h-[100dvh] print:max-w-none print:p-0 print:min-h-0">
        {/* Screen confirmation banner */}
        <div className="no-print flex items-center gap-3 p-4 mb-6 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
          <CheckCircle className="w-6 h-6 text-emerald-600 flex-shrink-0" aria-hidden="true" />
          <div className="text-sm">
            <p className="font-bold">Pendaftaran Berhasil Tercatat</p>
            <p className="text-emerald-800">
              Simpan atau cetak bukti pendaftaran resmi di bawah ini sebagai arsip verifikasi PPDB.
            </p>
          </div>
        </div>

        {/* Printable Official PPDB Registration Receipt */}
        <article className="bg-white rounded-2xl shadow-lg p-5 sm:p-8 border border-slate-200 print:shadow-none print:border-0 print:p-0 space-y-6">
          <SchoolLetterhead
            siteName={siteName}
            identitas={identitas}
            kontak={kontak}
            documentTitle="Bukti Pendaftaran Peserta Didik Baru (PPDB)"
            documentSubtitle={`Tahun Ajaran ${academicYear}/${academicYear + 1}`}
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
                {formData.tanggalLahir ? formatDateID(formData.tanggalLahir) : '-'}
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
            <h2 className="font-semibold text-slate-900 mb-1.5 text-xs uppercase tracking-wider">
              Langkah Selanjutnya
            </h2>
            <ul className="text-xs sm:text-sm text-slate-700 space-y-1">
              <li>1. Simpan bukti pendaftaran ini beserta email yang digunakan saat mendaftar.</li>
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
            onClick={onCheckStatus}
            className="px-5 py-3 bg-primary text-white rounded-xl hover:bg-accent active:scale-[0.98] transition-all text-sm font-semibold"
          >
            Cek Status Sekarang
          </button>
          <button
            type="button"
            onClick={onReset}
            className="px-5 py-3 border border-slate-300 bg-white text-slate-700 rounded-xl hover:bg-slate-50 text-sm font-semibold"
          >
            Daftar Lagi
          </button>
        </div>
      </div>
    </AnimasiHalaman>
  )
}
