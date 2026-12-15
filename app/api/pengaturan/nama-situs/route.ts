import { type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { guardAdminRequest, parseValidatedBody } from '../../../utils/apiHelpers'
import { getCacheHeaders } from '../../../utils/cache'
import { getSettingValue, upsertSettings } from '../../../utils/settingsStore'

const siteNameSchema = z
  .object({
    site_name: z.string().trim().min(1).max(120).optional(),
    value: z.string().trim().min(1).max(120).optional(),
  })
  .refine((d) => Boolean(d.site_name || d.value), { message: 'Nama sekolah wajib diisi' })

export async function GET() {
  const value = await getSettingValue('site_name')
  return NextResponse.json(
    { site_name: value || 'Sekolah Modern' },
    { headers: getCacheHeaders('settings') }
  )
}

async function handleUpdate(req: NextRequest) {
  const { response: authRes } = await guardAdminRequest(req)
  if (authRes) return authRes

  const { data, response } = await parseValidatedBody(req, siteNameSchema)
  if (response) return response

  const siteName = (data.site_name || data.value || '').trim()
  const { error } = await upsertSettings([{ key: 'site_name', value: siteName }])
  if (error) {
    return NextResponse.json({ error: 'Gagal menyimpan nama sekolah' }, { status: 500 })
  }
  return NextResponse.json({ success: true, site_name: siteName })
}

export const PUT = handleUpdate
export const POST = handleUpdate
