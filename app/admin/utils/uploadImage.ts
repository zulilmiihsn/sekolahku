/**
 * Admin image upload with validation before storage: MIME type
 * allow-list and a maximum file size are enforced here so panels
 * cannot store arbitrary files in the bucket.
 */
import { supabase } from '../../utils/supabaseClient'

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
}
const MAX_FILE_BYTES = 5 * 1024 * 1024

/**
 * Validates image MIME type and size (max 5 MB) before uploading to Supabase Storage.
 * Returns the public URL on success or throws a localized Indonesian validation error.
 */
export async function uploadAdminImage(bucket: string, file: File): Promise<string> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error('Format gambar harus JPG, PNG, WebP, atau GIF.')
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new Error('Ukuran gambar maksimal 5 MB.')
  }

  const ext = MIME_TO_EXT[file.type] || 'jpg'
  const filePath = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`

  const { error } = await supabase.storage.from(bucket).upload(filePath, file, {
    contentType: file.type,
    upsert: false,
  })

  if (error) {
    throw new Error(`Upload gagal: ${error.message}`)
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(filePath)
  return data.publicUrl
}
