import { type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { degradedResponse, guardAdminRequest, parseValidatedBody } from '../../../utils/apiHelpers'
import { getCacheHeaders } from '../../../utils/cache'
import { logError } from '../../../utils/logger'
import { revalidatePublicPaths } from '../../../utils/revalidate'
import { getSettingValueResult, SETTING_KEYS, upsertSettings } from '../../../utils/settingsStore'

const deskripsiSchema = z.object({
  deskripsi: z.string().trim().max(2000),
})

export async function GET() {
  const { value, error } = await getSettingValueResult(SETTING_KEYS.deskripsi)
  if (error) {
    logError('Setting deskripsi GET error', error, 'API')
    return degradedResponse({ deskripsi: '' })
  }
  return NextResponse.json({ deskripsi: value || '' }, { headers: getCacheHeaders('settings') })
}

export async function PUT(req: NextRequest) {
  const { response: authRes } = await guardAdminRequest(req)
  if (authRes) return authRes

  const { data, response } = await parseValidatedBody(req, deskripsiSchema)
  if (response) return response

  const { error } = await upsertSettings([{ key: SETTING_KEYS.deskripsi, value: data.deskripsi }])
  if (error) {
    return NextResponse.json({ error: 'Gagal menyimpan deskripsi' }, { status: 500 })
  }
  revalidatePublicPaths(['/'])
  return NextResponse.json({ success: true, deskripsi: data.deskripsi })
}
