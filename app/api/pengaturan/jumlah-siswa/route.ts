import { type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { degradedResponse, guardAdminRequest, parseValidatedBody } from '../../../utils/apiHelpers'
import { getCacheHeaders } from '../../../utils/cache'
import { logError } from '../../../utils/logger'
import { getSettingValueResult, SETTING_KEYS, upsertSettings } from '../../../utils/settingsStore'

const jumlahSiswaSchema = z.object({
  jumlah_siswa: z.coerce.number().int().min(0).max(1_000_000),
})

export async function GET() {
  const { value: raw, error } = await getSettingValueResult(SETTING_KEYS.jumlahSiswa)
  if (error) {
    logError('Setting jumlah-siswa GET error', error, 'API')
    return degradedResponse({ jumlah_siswa: 0 })
  }
  return NextResponse.json(
    { jumlah_siswa: Number.parseInt(raw || '0', 10) || 0 },
    { headers: getCacheHeaders('settings') }
  )
}

export async function PUT(req: NextRequest) {
  const { response: authRes } = await guardAdminRequest(req)
  if (authRes) return authRes

  const { data, response } = await parseValidatedBody(req, jumlahSiswaSchema)
  if (response) return response

  const { error } = await upsertSettings([
    { key: SETTING_KEYS.jumlahSiswa, value: String(data.jumlah_siswa) },
  ])
  if (error) {
    return NextResponse.json({ error: 'Gagal menyimpan jumlah siswa' }, { status: 500 })
  }
  return NextResponse.json({ success: true, jumlah_siswa: data.jumlah_siswa })
}
