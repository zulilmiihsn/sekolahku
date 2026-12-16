/**
 * Client-side pre-validation + authenticated server upload via POST /api/upload.
 * The server re-validates magic bytes and uploads using the Supabase service role,
 * so public storage buckets never need anonymous write policies.
 */
import { MAX_UPLOAD_BYTES, MAX_VIDEO_UPLOAD_BYTES } from '../../utils/uploadValidation'
import { tryRefreshSession } from './adminApi'

const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
const ALLOWED_VIDEO_MIME = new Set(['video/mp4', 'video/webm'])

export async function uploadAdminMedia(
  bucket: string,
  file: File,
  options?: { allowVideo?: boolean }
): Promise<string> {
  const allowVideo = Boolean(options?.allowVideo)
  const isImage = ALLOWED_IMAGE_MIME.has(file.type)
  const isVideo = allowVideo && ALLOWED_VIDEO_MIME.has(file.type)

  if (!isImage && !isVideo) {
    throw new Error(
      allowVideo
        ? 'Format file harus JPG, PNG, WebP, GIF, MP4, atau WebM.'
        : 'Format gambar harus JPG, PNG, WebP, atau GIF.'
    )
  }
  if (file.size === 0) {
    throw new Error('File tidak boleh kosong.')
  }
  const maxBytes = isVideo ? MAX_VIDEO_UPLOAD_BYTES : MAX_UPLOAD_BYTES
  if (file.size > maxBytes) {
    throw new Error(isVideo ? 'Ukuran video maksimal 15 MB.' : 'Ukuran gambar maksimal 5 MB.')
  }

  const formData = new FormData()
  formData.append('bucket', bucket)
  if (allowVideo) formData.append('allowVideo', '1')
  formData.append('file', file)

  let res = await fetch('/api/upload', {
    method: 'POST',
    credentials: 'include',
    body: formData,
  })

  if (res.status === 401) {
    const refreshed = await tryRefreshSession()
    if (refreshed) {
      res = await fetch('/api/upload', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      })
    }
  }

  const payload = (await res.json().catch(() => ({}))) as { url?: string; error?: string }
  if (!res.ok || !payload.url) {
    throw new Error(payload.error || 'Upload media gagal.')
  }

  return payload.url
}

export async function uploadAdminImage(bucket: string, file: File): Promise<string> {
  return uploadAdminMedia(bucket, file, { allowVideo: false })
}
