'use client'

import { AlertTriangle, RefreshCw } from 'lucide-react'
import Link from 'next/link'
import { useEffect } from 'react'
import { logError } from '../utils/logger'

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    logError('Unhandled admin route error', error.message, 'ADMIN')
  }, [error])

  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-200 p-7 text-center space-y-5">
        <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" aria-hidden="true" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-lg font-bold text-slate-900">Portal Admin Mengalami Gangguan</h1>
          <p className="text-sm text-slate-600">
            Terjadi kendala saat memuat panel admin. Data Anda tetap aman — silakan muat ulang
            halaman atau masuk kembali.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-accent active:scale-[0.98] transition-colors"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            Muat Ulang
          </button>
          <Link
            href="/admin/masuk"
            className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 text-sm font-semibold transition-colors"
          >
            Halaman Login
          </Link>
        </div>
      </div>
    </div>
  )
}
