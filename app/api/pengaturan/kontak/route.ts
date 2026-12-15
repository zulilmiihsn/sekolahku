import { type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { guardAdminRequest, parseValidatedBody } from '../../../utils/apiHelpers'
import { getCacheHeaders } from '../../../utils/cache'
import { logError } from '../../../utils/logger'
import { getSettingValues, upsertSettings } from '../../../utils/settingsStore'

const KONTAK_KEYS = [
  'alamat',
  'email_kontak',
  'telepon',
  'lat_sekolah',
  'lng_sekolah',
  'fax',
  'website',
  'jam_operasional',
  'media_sosial',
]

const kontakSchema = z.object({
  alamat: z.string().trim().max(500).optional(),
  email: z.string().trim().max(150).optional(),
  telepon: z.string().trim().max(40).optional(),
  lat: z.string().trim().max(30).optional(),
  lng: z.string().trim().max(30).optional(),
  fax: z.string().trim().max(40).optional(),
  website: z.string().trim().max(200).optional(),
  jamOperasional: z.record(z.string(), z.string()).optional(),
  mediaSosial: z.record(z.string(), z.string().optional()).optional(),
})

function safeJsonParse<T>(raw: string | undefined): T | null {
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

export async function GET() {
  try {
    const result = await getSettingValues(KONTAK_KEYS)
    return NextResponse.json(
      {
        alamat: result.alamat || 'Jl. Pendidikan No. 123, Jakarta',
        email: result.email_kontak || 'info@sekolahmodern.com',
        telepon: result.telepon || '021-12345678',
        lat: result.lat_sekolah || '-6.2',
        lng: result.lng_sekolah || '106.816666',
        fax: result.fax || '',
        website: result.website || '',
        jamOperasional: safeJsonParse<Record<string, string>>(result.jam_operasional),
        mediaSosial: safeJsonParse<Record<string, string>>(result.media_sosial),
      },
      { headers: getCacheHeaders('settings') }
    )
  } catch (error) {
    logError(
      'Setting kontak GET error',
      error instanceof Error ? error.message : String(error),
      'API'
    )
    return NextResponse.json({ error: 'Gagal memuat kontak' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const { response: authRes } = await guardAdminRequest(req)
  if (authRes) return authRes

  const { data: body, response } = await parseValidatedBody(req, kontakSchema)
  if (response) return response

  const entries: Array<{ key: string; value: string }> = []
  if (body.alamat !== undefined) entries.push({ key: 'alamat', value: body.alamat })
  if (body.email !== undefined) entries.push({ key: 'email_kontak', value: body.email })
  if (body.telepon !== undefined) entries.push({ key: 'telepon', value: body.telepon })
  if (body.lat !== undefined) entries.push({ key: 'lat_sekolah', value: body.lat })
  if (body.lng !== undefined) entries.push({ key: 'lng_sekolah', value: body.lng })
  if (body.fax !== undefined) entries.push({ key: 'fax', value: body.fax })
  if (body.website !== undefined) entries.push({ key: 'website', value: body.website })
  if (body.jamOperasional !== undefined) {
    entries.push({ key: 'jam_operasional', value: JSON.stringify(body.jamOperasional) })
  }
  if (body.mediaSosial !== undefined) {
    entries.push({ key: 'media_sosial', value: JSON.stringify(body.mediaSosial) })
  }

  if (entries.length === 0) {
    return NextResponse.json({ error: 'Tidak ada data yang diperbarui' }, { status: 400 })
  }

  const { error } = await upsertSettings(entries)
  if (error) {
    logError('Setting kontak POST error', error, 'API')
    return NextResponse.json({ error: 'Gagal menyimpan kontak' }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
