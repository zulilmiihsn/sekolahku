import { type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { degradedResponse, guardAdminRequest, parseValidatedBody } from '../../../utils/apiHelpers'
import { getCacheHeaders } from '../../../utils/cache'
import { DEFAULT_KONTAK } from '../../../utils/defaults'
import { logError } from '../../../utils/logger'
import { revalidatePublicPaths } from '../../../utils/revalidate'
import {
  getSettingValuesResult,
  KONTAK_SETTING_KEYS,
  type SettingKey,
  upsertSettings,
} from '../../../utils/settingsStore'

const KONTAK_KEYS = Object.values(KONTAK_SETTING_KEYS)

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

function buildKontakPayload(result: Record<string, string>) {
  return {
    alamat: result[KONTAK_SETTING_KEYS.alamat] || DEFAULT_KONTAK.alamat,
    email: result[KONTAK_SETTING_KEYS.email] || DEFAULT_KONTAK.email,
    telepon: result[KONTAK_SETTING_KEYS.telepon] || DEFAULT_KONTAK.telepon,
    lat: result[KONTAK_SETTING_KEYS.lat] || DEFAULT_KONTAK.lat,
    lng: result[KONTAK_SETTING_KEYS.lng] || DEFAULT_KONTAK.lng,
    fax: result[KONTAK_SETTING_KEYS.fax] || '',
    website: result[KONTAK_SETTING_KEYS.website] || '',
    jamOperasional: safeJsonParse<Record<string, string>>(
      result[KONTAK_SETTING_KEYS.jamOperasional]
    ),
    mediaSosial: safeJsonParse<Record<string, string>>(result[KONTAK_SETTING_KEYS.mediaSosial]),
  }
}

export async function GET() {
  try {
    const { values, error } = await getSettingValuesResult(KONTAK_KEYS)
    if (error) {
      logError('Setting kontak GET error', error, 'API')
      return degradedResponse(buildKontakPayload({}))
    }
    return NextResponse.json(buildKontakPayload(values), { headers: getCacheHeaders('settings') })
  } catch (error) {
    logError(
      'Setting kontak GET exception',
      error instanceof Error ? error.message : String(error),
      'API'
    )
    return degradedResponse(buildKontakPayload({}))
  }
}

export async function POST(req: NextRequest) {
  const { response: authRes } = await guardAdminRequest(req)
  if (authRes) return authRes

  const { data: body, response } = await parseValidatedBody(req, kontakSchema)
  if (response) return response

  const entries: Array<{ key: SettingKey; value: string }> = []
  if (body.alamat !== undefined)
    entries.push({ key: KONTAK_SETTING_KEYS.alamat, value: body.alamat })
  if (body.email !== undefined) entries.push({ key: KONTAK_SETTING_KEYS.email, value: body.email })
  if (body.telepon !== undefined)
    entries.push({ key: KONTAK_SETTING_KEYS.telepon, value: body.telepon })
  if (body.lat !== undefined) entries.push({ key: KONTAK_SETTING_KEYS.lat, value: body.lat })
  if (body.lng !== undefined) entries.push({ key: KONTAK_SETTING_KEYS.lng, value: body.lng })
  if (body.fax !== undefined) entries.push({ key: KONTAK_SETTING_KEYS.fax, value: body.fax })
  if (body.website !== undefined)
    entries.push({ key: KONTAK_SETTING_KEYS.website, value: body.website })
  if (body.jamOperasional !== undefined) {
    entries.push({
      key: KONTAK_SETTING_KEYS.jamOperasional,
      value: JSON.stringify(body.jamOperasional),
    })
  }
  if (body.mediaSosial !== undefined) {
    entries.push({
      key: KONTAK_SETTING_KEYS.mediaSosial,
      value: JSON.stringify(body.mediaSosial),
    })
  }

  if (entries.length === 0) {
    return NextResponse.json({ error: 'Tidak ada data yang diperbarui' }, { status: 400 })
  }

  const { error } = await upsertSettings(entries)
  if (error) {
    logError('Setting kontak POST error', error, 'API')
    return NextResponse.json({ error: 'Gagal menyimpan kontak' }, { status: 500 })
  }

  revalidatePublicPaths(['/'], 'layout')
  revalidatePublicPaths(['/privasi'])
  return NextResponse.json({ success: true })
}
