'use client'

import { CheckCircle, Send } from 'lucide-react'
import { type FormEvent, useId, useState } from 'react'

const INITIAL_STATE = {
  nama: '',
  kontak: '',
  kategori: 'ppdb' as 'ppdb' | 'akademik' | 'saran' | 'pengaduan' | 'umum',
  subjek: '',
  isi: '',
  _hp: '',
}

export default function PesanForm() {
  const baseId = useId()
  const [form, setForm] = useState(INITIAL_STATE)
  const [submitting, setSubmitting] = useState(false)
  const [sentMessage, setSentMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitting(true)
    setErrorMessage('')
    setSentMessage('')

    try {
      const res = await fetch('/api/pesan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const json = (await res.json().catch(() => ({}))) as { message?: string; error?: string }
      if (!res.ok) {
        throw new Error(json.error || 'Gagal mengirim pesan. Silakan coba lagi.')
      }
      setSentMessage(json.message || 'Pesan Anda berhasil dikirim.')
      setForm(INITIAL_STATE)
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal mengirim pesan.')
    } finally {
      setSubmitting(false)
    }
  }

  const fieldClass =
    'w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-shadow'

  if (sentMessage) {
    return (
      <div className="bg-slate-50/80 rounded-2xl p-6 sm:p-8 border border-slate-200/80 flex flex-col justify-center items-start gap-4">
        <CheckCircle className="w-8 h-8 text-emerald-700" strokeWidth={1.75} aria-hidden="true" />
        <div>
          <h3 className="text-lg font-bold text-slate-900">Pesan Terkirim</h3>
          <p className="text-sm text-slate-600 mt-1 leading-relaxed">{sentMessage}</p>
        </div>
        <button
          type="button"
          onClick={() => setSentMessage('')}
          className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 text-xs font-semibold transition-colors"
        >
          Kirim Pesan Lainnya
        </button>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-slate-50/80 rounded-2xl p-6 sm:p-7 border border-slate-200/80 space-y-4"
    >
      <div>
        <h3 className="text-lg font-bold text-slate-900">Kirim Pesan &amp; Pengaduan</h3>
        <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
          Pertanyaan PPDB, saran, atau masukan wali murid langsung masuk ke sekretariat sekolah.
        </p>
      </div>

      {/* Honeypot anti-spam field */}
      <input
        type="text"
        name="_hp"
        tabIndex={-1}
        autoComplete="off"
        value={form._hp}
        onChange={(e) => setForm((p) => ({ ...p, _hp: e.target.value }))}
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label
            htmlFor={`${baseId}-nama`}
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Nama Lengkap *
          </label>
          <input
            id={`${baseId}-nama`}
            type="text"
            required
            minLength={2}
            maxLength={120}
            value={form.nama}
            onChange={(e) => setForm((p) => ({ ...p, nama: e.target.value }))}
            placeholder="Nama orang tua / siswa"
            className={fieldClass}
          />
        </div>
        <div>
          <label
            htmlFor={`${baseId}-kontak`}
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Email / No. WhatsApp *
          </label>
          <input
            id={`${baseId}-kontak`}
            type="text"
            required
            minLength={5}
            maxLength={150}
            value={form.kontak}
            onChange={(e) => setForm((p) => ({ ...p, kontak: e.target.value }))}
            placeholder="0812... atau email@domain.com"
            className={fieldClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label
            htmlFor={`${baseId}-kategori`}
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Kategori
          </label>
          <select
            id={`${baseId}-kategori`}
            value={form.kategori}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                kategori: e.target.value as typeof INITIAL_STATE.kategori,
              }))
            }
            className={fieldClass}
          >
            <option value="ppdb">PPDB</option>
            <option value="akademik">Akademik</option>
            <option value="saran">Saran &amp; Masukan</option>
            <option value="pengaduan">Pengaduan</option>
            <option value="umum">Umum</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label
            htmlFor={`${baseId}-subjek`}
            className="block text-xs font-semibold text-slate-700 mb-1"
          >
            Subjek Pesan *
          </label>
          <input
            id={`${baseId}-subjek`}
            type="text"
            required
            minLength={3}
            maxLength={160}
            value={form.subjek}
            onChange={(e) => setForm((p) => ({ ...p, subjek: e.target.value }))}
            placeholder="Ringkasan pertanyaan atau masukan"
            className={fieldClass}
          />
        </div>
      </div>

      <div>
        <label
          htmlFor={`${baseId}-isi`}
          className="block text-xs font-semibold text-slate-700 mb-1"
        >
          Isi Pesan *
        </label>
        <textarea
          id={`${baseId}-isi`}
          required
          minLength={10}
          maxLength={2000}
          rows={3}
          value={form.isi}
          onChange={(e) => setForm((p) => ({ ...p, isi: e.target.value }))}
          placeholder="Tulis pesan Anda secara jelas..."
          className={fieldClass}
        />
      </div>

      {errorMessage && (
        <p
          role="alert"
          className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
        >
          {errorMessage}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="text-[11px] text-slate-500">
          Data digunakan khusus untuk tindak lanjut sekolah.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white hover:bg-accent text-sm font-semibold transition-colors active:scale-[0.98] disabled:opacity-50"
        >
          <Send className="w-4 h-4" aria-hidden="true" />
          {submitting ? 'Mengirim...' : 'Kirim Pesan'}
        </button>
      </div>
    </form>
  )
}
