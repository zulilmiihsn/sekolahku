'use client'

import { ArrowLeft, Eye, EyeOff, Lock } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { type FormEvent, useState } from 'react'
import SchoolLogoMark from '../../../components/SchoolLogoMark'
import { adminFetch, adminJsonInit } from '../utils/adminApi'

interface AdminLoginClientProps {
  siteName: string
  logoUrl?: string
}

export default function AdminLoginClient({ siteName, logoUrl }: AdminLoginClientProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      await adminFetch(
        '/api/masuk',
        adminJsonInit('POST', { username, password }),
        'Login gagal. Periksa kembali kredensial Anda.'
      )

      router.push('/admin')
      router.refresh()
    } catch (err) {
      setError(
        err instanceof TypeError
          ? 'Tidak dapat terhubung ke server.'
          : err instanceof Error
            ? err.message
            : 'Login gagal. Periksa kembali kredensial Anda.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-[100dvh] flex flex-col items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center text-center gap-3">
          <SchoolLogoMark
            logoUrl={logoUrl}
            alt={`Logo ${siteName}`}
            className="w-12 h-12 text-primary"
          />
          <div>
            <h1 className="text-2xl font-extrabold text-brand-dark tracking-tight">Portal Admin</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Masuk untuk mengelola konten website dan PPDB {siteName}.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleLogin}
          className="bg-white rounded-2xl shadow-sm p-6 sm:p-7 flex flex-col gap-4 border border-slate-200/80"
        >
          <div>
            <label
              htmlFor="admin-username"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Username
            </label>
            <input
              id="admin-username"
              type="text"
              autoComplete="username"
              placeholder="Masukkan username admin"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Masukkan password"
                className="w-full px-3.5 py-2.5 pr-11 rounded-xl border border-slate-300 text-sm text-slate-900 focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 p-2 rounded-lg text-slate-400 hover:text-slate-700"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="text-red-700 text-xs bg-red-50 border border-red-200 p-3 rounded-xl"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-accent active:scale-[0.98] transition-all disabled:opacity-50"
          >
            <Lock className="w-4 h-4" aria-hidden="true" />
            {loading ? 'Memverifikasi...' : 'Masuk ke Dashboard'}
          </button>
        </form>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Kembali ke Website Sekolah
          </Link>
        </div>
      </div>
    </main>
  )
}
