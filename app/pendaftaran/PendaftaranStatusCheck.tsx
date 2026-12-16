'use client'

import { Printer, Search } from 'lucide-react'
import { type FormEvent, useEffect, useState } from 'react'
import SchoolLetterhead, {
  type LetterheadIdentity,
  type LetterheadKontak,
} from '../../components/SchoolLetterhead'
import { formatDateID } from '../utils/urlHelpers'

interface CekResult {
  kode: string
  namaLengkap: string
  status: string
  tanggalDaftar: string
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

interface PendaftaranStatusCheckProps {
  initialKode?: string
  initialEmail?: string
  siteName: string
  identitas?: LetterheadIdentity
  kontak?: LetterheadKontak
  academicYear: number
  inputClass: string
}

export default function PendaftaranStatusCheck({
  initialKode = '',
  initialEmail = '',
  siteName,
  identitas,
  kontak,
  academicYear,
  inputClass,
}: PendaftaranStatusCheckProps) {
  const [cekKode, setCekKode] = useState(initialKode)
  const [cekEmail, setCekEmail] = useState(initialEmail)
  const [cekLoading, setCekLoading] = useState(false)
  const [cekError, setCekError] = useState('')
  const [cekResult, setCekResult] = useState<CekResult | null>(null)
  const [printDate, setPrintDate] = useState('')

  useEffect(() => {
    setPrintDate(formatDateID(new Date()))
  }, [])

  useEffect(() => {
    if (initialKode) setCekKode(initialKode)
    if (initialEmail) setCekEmail(initialEmail)
  }, [initialKode, initialEmail])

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

  return (
    <div className="max-w-xl mx-auto bg-white/95 rounded-2xl shadow-lg p-5 sm:p-8 border border-gray-100 space-y-6 print:max-w-none print:shadow-none print:border-0 print:p-0">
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
            placeholder={`PPDB-${academicYear}-0001`}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="cekEmail" className="block text-sm font-medium text-gray-700 mb-1.5">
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
            documentSubtitle={`Tahun Ajaran ${academicYear}/${academicYear + 1}`}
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
              Terdaftar pada {formatDateID(cekResult.tanggalDaftar)}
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
            Dicetak dari portal resmi {siteName}
            {printDate ? ` pada ${printDate}` : ''}.
          </p>
        </article>
      )}
    </div>
  )
}
