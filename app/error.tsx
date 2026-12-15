'use client'

import { useEffect } from 'react'
import { logError } from './utils/logger'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    logError('Unhandled route error', error.message, 'APP')
  }, [error])

  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-background px-4">
      <div className="text-center max-w-md bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-2xl font-bold text-primary mb-3">Terjadi Kesalahan</h1>
        <p className="text-gray-600 mb-6 text-sm">Maaf, halaman gagal dimuat. Silakan coba lagi.</p>
        <button
          type="button"
          onClick={() => reset()}
          className="px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-accent active:scale-[0.98] transition-all"
        >
          Coba Lagi
        </button>
      </div>
    </div>
  )
}
