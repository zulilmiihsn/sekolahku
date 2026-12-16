'use client'

import { Image as ImageIcon, Loader2, RotateCcw, Trash2, UploadCloud } from 'lucide-react'
import { type ChangeEvent, useId, useRef, useState } from 'react'
import { isVideoMediaUrl } from '../../utils/uploadValidation'
import { uploadAdminMedia } from '../utils/uploadImage'

interface AdminImageInputProps {
  value: string
  onChange: (url: string) => void
  bucket: 'berita' | 'guru' | 'fasilitas' | 'prestasi' | 'identitas' | 'galeri' | 'ekstrakurikuler'
  placeholder?: string
  allowVideo?: boolean
  defaultPreviewUrl?: string
  resetLabel?: string
}

function isPreviewableUrl(url: string): boolean {
  const t = url.trim()
  return t.startsWith('/') || t.startsWith('https://') || t.startsWith('http://')
}

export default function AdminImageInput({
  value,
  onChange,
  bucket,
  placeholder,
  allowVideo = false,
  defaultPreviewUrl,
  resetLabel = 'Hapus & Pakai Default',
}: AdminImageInputProps) {
  const inputId = useId()
  const fileRef = useRef<HTMLInputElement | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const effectivePlaceholder =
    placeholder ||
    (allowVideo
      ? 'https://... (foto atau video .mp4/.webm) atau unggah langsung'
      : 'https://... atau unggah langsung dari perangkat')

  const acceptTypes = allowVideo
    ? 'image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm'
    : 'image/jpeg,image/png,image/webp,image/gif'

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setUploading(true)
    setError(null)
    try {
      const uploadedUrl = await uploadAdminMedia(bucket, file, { allowVideo })
      onChange(uploadedUrl)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengunggah media.')
    } finally {
      setUploading(false)
    }
  }

  const hasCustomMedia = Boolean(value.trim()) && isPreviewableUrl(value)
  const customIsVideo = hasCustomMedia && isVideoMediaUrl(value)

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
          placeholder={effectivePlaceholder}
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
        />

        <input
          id={inputId}
          ref={fileRef}
          type="file"
          accept={acceptTypes}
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
          {uploading ? 'Mengunggah...' : allowVideo ? 'Upload Foto / Video' : 'Upload Foto'}
        </button>
      </div>

      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}

      {hasCustomMedia ? (
        <div className="flex items-center gap-3 p-2.5 rounded-lg border border-gray-200 bg-gray-50">
          {customIsVideo ? (
            <video
              src={value}
              muted
              playsInline
              loop
              autoPlay
              className="w-24 h-14 rounded-lg object-cover border border-gray-200 bg-slate-900 flex-shrink-0"
            />
          ) : (
            /* biome-ignore lint/performance/noImgElement: admin preview supports arbitrary pasted image URLs */
            <img
              src={value}
              alt="Pratinjau media"
              className="w-20 h-14 rounded-lg object-cover border border-gray-200 bg-white flex-shrink-0"
            />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-gray-800 truncate">{value}</p>
            <p className="text-[11px] text-gray-500">
              {customIsVideo ? 'Video latar aktif (MP4/WebM)' : 'Gambar kustom aktif'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label={defaultPreviewUrl ? resetLabel : 'Hapus gambar'}
            title={defaultPreviewUrl ? resetLabel : 'Hapus gambar'}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-red-600 hover:bg-red-50 transition-colors flex-shrink-0"
          >
            {defaultPreviewUrl ? (
              <>
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{resetLabel}</span>
              </>
            ) : (
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      ) : defaultPreviewUrl ? (
        <div className="flex items-center gap-3 p-2.5 rounded-lg border border-dashed border-gray-300 bg-gray-50/70">
          {/* biome-ignore lint/performance/noImgElement: static default hero thumbnail */}
          <img
            src={defaultPreviewUrl}
            alt="Pratinjau latar bawaan"
            className="w-20 h-14 rounded-lg object-cover border border-gray-200 bg-white flex-shrink-0"
          />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-gray-700">Menggunakan Background Default</p>
            <p className="text-[11px] text-gray-500">
              {allowVideo
                ? 'Unggah foto (maks. 5 MB) atau video MP4/WebM (maks. 15 MB) untuk mengganti.'
                : 'Unggah foto (maks. 5 MB) atau tempel URL untuk mengganti.'}
            </p>
          </div>
        </div>
      ) : (
        <p className="text-xs text-gray-500 flex items-center gap-1.5">
          <ImageIcon className="w-3.5 h-3.5 text-gray-400" aria-hidden="true" />
          {allowVideo
            ? 'Upload foto (JPG/PNG/WebP/GIF, maks. 5 MB) atau video (MP4/WebM, maks. 15 MB), atau tempel URL.'
            : 'Upload langsung (JPG/PNG/WebP/GIF, maks. 5 MB) atau tempel URL gambar.'}
        </p>
      )}
    </div>
  )
}
