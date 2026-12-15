/**
 * Client-side pre-validation + authenticated server upload via POST /api/upload.
 * The server re-validates magic bytes and uploads using the Supabase service role,
 * so public storage buckets never need anonymous write policies.
 */
import { MAX_UPLOAD_BYTES } from '../../utils/uploadValidation'

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif'])

export async function uploadAdminImage(bucket: string, file: File): Promise<string> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error('Format gambar harus JPG, PNG, WebP, atau GIF.')
  }
  if (file.size === 0) {
    throw new Error('File gambar tidak boleh kosong.')
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Ukuran gambar maksimal 5 MB.')
  }

  const formData = new FormData()
  formData.append('bucket', bucket)
  formData.append('file', file)

  const res = await fetch('/api/upload', {
    method: 'POST',
    credentials: 'include',
    body: formData,
  })

  const payload = (await res.json().catch(() => ({}))) as { url?: string; error?: string }
  if (!res.ok || !payload.url) {
    throw new Error(payload.error || 'Upload gambar gagal.')
  }

  return payload.url
}
