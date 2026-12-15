import { type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { degradedResponse, guardAdminRequest, parseValidatedBody } from '../../../utils/apiHelpers'
import { getCacheHeaders } from '../../../utils/cache'
import { logError } from '../../../utils/logger'
import { getSettingValueResult, SETTING_KEYS, upsertSettings } from '../../../utils/settingsStore'

const jumlahGuruSchema = z.object({
  jumlah_guru: z.coerce.number().int().min(0).max(100_000),
})

export async function GET() {
  const { value: raw, error } = await getSettingValueResult(SETTING_KEYS.jumlahGuru)
  if (error) {
    logError('Setting jumlah-guru GET error', error, 'API')
    return degradedResponse({ jumlah_guru: 0 })
  }
  return NextResponse.json(
    { jumlah_guru: Number.parseInt(raw || '0', 10) || 0 },
    { headers: getCacheHeaders('settings') }
  )
}

export async function PUT(req: NextRequest) {
  const { response: authRes } = await guardAdminRequest(req)
  if (authRes) return authRes

  const { data, response } = await parseValidatedBody(req, jumlahGuruSchema)
  if (response) return response

  const { error } = await upsertSettings([
    { key: SETTING_KEYS.jumlahGuru, value: String(data.jumlah_guru) },
  ])
  if (error) {
    return NextResponse.json({ error: 'Gagal menyimpan jumlah guru' }, { status: 500 })
  }
  return NextResponse.json({ success: true, jumlah_guru: data.jumlah_guru })
}
