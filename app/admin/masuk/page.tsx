'use client'

import { useRouter } from 'next/navigation'
import { type FormEvent, useState } from 'react'
import { adminFetch, adminJsonInit } from '../utils/adminApi'

export default function AdminLogin() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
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
    } catch (error) {
      setError(
        error instanceof TypeError
          ? 'Tidak dapat terhubung ke server.'
          : error instanceof Error
            ? error.message
            : 'Login gagal. Periksa kembali kredensial Anda.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-[100dvh] flex items-center justify-center bg-background px-4">
      <form
        onSubmit={handleLogin}
        className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-sm flex flex-col gap-5 border border-gray-100"
      >
        <h1 className="text-2xl font-bold text-primary mb-2 text-center">Login Admin</h1>
        <div>
          <label htmlFor="admin-username" className="block text-sm font-medium text-gray-700 mb-1">
            Username
          </label>
          <input
            id="admin-username"
            type="text"
            autoComplete="username"
            placeholder="Masukkan username"
            className="w-full p-3 rounded-lg border border-primary/30 focus:ring-2 focus:ring-accent outline-none"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="admin-password" className="block text-sm font-medium text-gray-700 mb-1">
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            placeholder="Masukkan password"
            className="w-full p-3 rounded-lg border border-primary/30 focus:ring-2 focus:ring-accent outline-none"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        {error && (
          <div role="alert" className="text-red-600 text-sm text-center bg-red-50 p-2.5 rounded-lg">
            {error}
          </div>
        )}
        <button
          type="submit"
          className="mt-2 px-6 py-3 rounded-full bg-primary text-white font-semibold shadow-lg hover:bg-accent transition-colors duration-200 disabled:opacity-50"
          disabled={loading}
        >
          {loading ? 'Memproses...' : 'Login'}
        </button>
      </form>
    </main>
  )
}
