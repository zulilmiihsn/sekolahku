import crypto from 'node:crypto'
import { type NextRequest, NextResponse } from 'next/server'
import { guardAdminRequest } from '../../utils/apiHelpers'
import { logError } from '../../utils/logger'
import { supabaseAdmin } from '../../utils/supabaseAdmin'
import {
  detectMediaSignature,
  MAX_UPLOAD_BYTES,
  MAX_VIDEO_UPLOAD_BYTES,
  normalizeUploadBucket,
} from '../../utils/uploadValidation'

const FALLBACK_BUCKET = 'galeri'

export async function POST(req: NextRequest) {
  const { response: authRes } = await guardAdminRequest(req)
  if (authRes) return authRes

  try {
    const formData = await req.formData()
    const file = formData.get('file')
    const requestedBucket = normalizeUploadBucket(formData.get('bucket'))
    const allowVideo = formData.get('allowVideo') === '1' && requestedBucket === 'identitas'

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'File media wajib disertakan.' }, { status: 400 })
    }

    if (file.size === 0) {
      return NextResponse.json({ error: 'File tidak boleh kosong.' }, { status: 400 })
    }

    const hardMax = allowVideo ? MAX_VIDEO_UPLOAD_BYTES : MAX_UPLOAD_BYTES
    if (file.size > hardMax) {
      return NextResponse.json(
        {
          error: allowVideo
            ? 'Ukuran media maksimal 15 MB untuk video atau 5 MB untuk gambar.'
            : 'Ukuran gambar maksimal 5 MB.',
        },
        { status: 400 }
      )
    }

    const arrayBuffer = await file.arrayBuffer()
    const bytes = new Uint8Array(arrayBuffer)
    const detected = detectMediaSignature(bytes, allowVideo)

    if (!detected) {
      return NextResponse.json(
        {
          error: allowVideo
            ? 'Format file tidak valid. Gunakan gambar (JPG, PNG, WebP, GIF) atau video (MP4, WebM) asli.'
            : 'Format file tidak valid. Gunakan gambar JPG, PNG, WebP, atau GIF asli.',
        },
        { status: 400 }
      )
    }

    if (detected.kind === 'image' && file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: 'Ukuran gambar maksimal 5 MB.' }, { status: 400 })
    }

    const randomToken = crypto.randomBytes(6).toString('hex')
    const baseName = `${Date.now()}-${randomToken}.${detected.ext}`

    let finalBucket = requestedBucket
    let finalPath = baseName

    let uploadRes = await supabaseAdmin.storage.from(finalBucket).upload(finalPath, bytes, {
      contentType: detected.mime,
      upsert: false,
    })

    // Fallback to shared 'galeri' bucket only for images when a dedicated bucket does not exist yet
    if (uploadRes.error && detected.kind === 'image' && requestedBucket !== FALLBACK_BUCKET) {
      const msg = uploadRes.error.message.toLowerCase()
      if (msg.includes('not found') || msg.includes('bucket')) {
        finalBucket = FALLBACK_BUCKET
        finalPath = `${requestedBucket}/${baseName}`
        uploadRes = await supabaseAdmin.storage.from(finalBucket).upload(finalPath, bytes, {
          contentType: detected.mime,
          upsert: false,
        })
      }
    }

    if (uploadRes.error) {
      logError('Admin upload storage error', uploadRes.error.message, 'API')
      return NextResponse.json(
        {
          error:
            detected.kind === 'video'
              ? 'Upload video gagal. Pastikan bucket "identitas" di Supabase Storage sudah dibuat dengan skrip setup-storage.sql.'
              : 'Upload gambar ke penyimpanan gagal. Pastikan konfigurasi Supabase Storage aktif.',
        },
        { status: 500 }
      )
    }

    const { data } = supabaseAdmin.storage.from(finalBucket).getPublicUrl(finalPath)

    return NextResponse.json(
      {
        url: data.publicUrl,
        bucket: finalBucket,
        path: finalPath,
        kind: detected.kind,
      },
      { status: 201 }
    )
  } catch (error) {
    logError(
      'Admin upload exception',
      error instanceof Error ? error.message : String(error),
      'API'
    )
    return NextResponse.json({ error: 'Gagal memproses unggahan media.' }, { status: 500 })
  }
}
