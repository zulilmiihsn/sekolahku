import { type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { degradedResponse, guardAdminRequest, parseValidatedBody } from '../../../utils/apiHelpers'
import { getCacheHeaders } from '../../../utils/cache'
import { DEFAULT_SITE_NAME } from '../../../utils/defaults'
import { logError } from '../../../utils/logger'
import { revalidatePublicPaths } from '../../../utils/revalidate'
import { getSettingValueResult, SETTING_KEYS, upsertSettings } from '../../../utils/settingsStore'

const siteNameSchema = z
  .object({
    site_name: z.string().trim().min(1).max(120).optional(),
    value: z.string().trim().min(1).max(120).optional(),
  })
  .refine((d) => Boolean(d.site_name || d.value), { message: 'Nama sekolah wajib diisi' })

export async function GET() {
  const { value, error } = await getSettingValueResult(SETTING_KEYS.siteName)
  if (error) {
    logError('Setting nama-situs GET error', error, 'API')
    return degradedResponse({ site_name: DEFAULT_SITE_NAME })
  }
  return NextResponse.json(
    { site_name: value || DEFAULT_SITE_NAME },
    { headers: getCacheHeaders('settings') }
  )
}

async function handleUpdate(req: NextRequest) {
  const { response: authRes } = await guardAdminRequest(req)
  if (authRes) return authRes

  const { data, response } = await parseValidatedBody(req, siteNameSchema)
  if (response) return response

  const siteName = (data.site_name || data.value || '').trim()
  const { error } = await upsertSettings([{ key: SETTING_KEYS.siteName, value: siteName }])
  if (error) {
    return NextResponse.json({ error: 'Gagal menyimpan nama sekolah' }, { status: 500 })
  }
  revalidatePublicPaths(['/'], 'layout')
  revalidatePublicPaths(['/opengraph-image'])
  return NextResponse.json({ success: true, site_name: siteName })
}

export const PUT = handleUpdate
export const POST = handleUpdate
