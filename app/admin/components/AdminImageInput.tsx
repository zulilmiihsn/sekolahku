'use client'

import { Image as ImageIcon, Loader2, Trash2, UploadCloud } from 'lucide-react'
import { type ChangeEvent, useId, useRef, useState } from 'react'
import { uploadAdminImage } from '../utils/uploadImage'

interface AdminImageInputProps {
  value: string
  onChange: (url: string) => void
  bucket: 'berita' | 'guru' | 'fasilitas' | 'prestasi' | 'identitas' | 'galeri' | 'ekstrakurikuler'
  placeholder?: string
}

function isPreviewableUrl(url: string): boolean {
  const t = url.trim()
  return t.startsWith('/') || t.startsWith('https://') || t.startsWith('http://')
}

export default function AdminImageInput({
  value,
  onChange,
  bucket,
  placeholder = 'https://... atau unggah langsung dari perangkat',
}: AdminImageInputProps) {
  const inputId = useId()
  const fileRef = useRef<HTMLInputElement | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setUploading(true)
    setError(null)
    try {
      const uploadedUrl = await uploadAdminImage(bucket, file)
      onChange(uploadedUrl)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengunggah gambar.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-2.5">
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => {
            setError(null)
            onChange(e.target.value)
          }}
          placeholder={placeholder}
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
        />

        <input
          id={inputId}
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleFileChange}
          disabled={uploading}
          className="hidden"
        />

        <button
          type="button"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border border-primary/30 bg-primary/5 text-primary hover:bg-primary/10 text-sm font-medium transition-colors disabled:opacity-50 whitespace-nowrap"
        >
          {uploading ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : (
            <UploadCloud className="w-4 h-4" aria-hidden="true" />
          )}
          {uploading ? 'Mengunggah...' : 'Upload Foto'}
        </button>
      </div>

      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}

      {value && isPreviewableUrl(value) ? (
        <div className="flex items-center gap-3 p-2.5 rounded-lg border border-gray-200 bg-gray-50">
          {/* Native img handles arbitrary user-pasted URLs safely without Next image host allow-list crashes */}
          {/* biome-ignore lint/performance/noImgElement: admin preview supports arbitrary pasted image URLs */}
          <img
            src={value}
            alt="Pratinjau gambar"
            className="w-14 h-14 rounded-lg object-cover border border-gray-200 bg-white flex-shrink-0"
          />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-gray-700 truncate">{value}</p>
            <p className="text-[11px] text-gray-500">JPG, PNG, WebP, GIF (maks. 5 MB)</p>
          </div>
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Hapus gambar"
            className="p-1.5 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <p className="text-xs text-gray-500 flex items-center gap-1.5">
          <ImageIcon className="w-3.5 h-3.5 text-gray-400" aria-hidden="true" />
          Upload langsung (JPG/PNG/WebP/GIF, maks. 5 MB) atau tempel URL gambar.
        </p>
      )}
    </div>
  )
}
