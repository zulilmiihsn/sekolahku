import { type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { degradedResponse, guardAdminRequest, parseValidatedBody } from './apiHelpers'
import { getCacheHeaders } from './cache'
import { logError } from './logger'
import { revalidatePublicPaths } from './revalidate'
import { getSettingValueResult, type SettingKey, upsertSettings } from './settingsStore'

/**
 * Shared handler factory for non-negative integer school statistics stored in `Setting`.
 */
export function createNumericSettingHandlers(
  settingKey: SettingKey,
  fieldName: string,
  label: string
) {
  const schema = z.object({
    [fieldName]: z.coerce.number().int().min(0).max(100_000),
  })

  async function handleGet() {
    const { value: raw, error } = await getSettingValueResult(settingKey)
    if (error) {
      logError(`Setting ${fieldName} GET error`, error, 'API')
      return degradedResponse({ [fieldName]: 0 })
    }
    return NextResponse.json(
      { [fieldName]: Number.parseInt(raw || '0', 10) || 0 },
      { headers: getCacheHeaders('settings') }
    )
  }

  async function handlePut(req: NextRequest) {
    const { response: authRes } = await guardAdminRequest(req)
    if (authRes) return authRes

    const { data, response } = await parseValidatedBody(req, schema)
    if (response) return response

    const nextValue = data[fieldName]
    const { error } = await upsertSettings([{ key: settingKey, value: String(nextValue) }])
    if (error) {
      logError(`Setting ${fieldName} PUT error`, error, 'API')
      return NextResponse.json({ error: `Gagal menyimpan ${label}` }, { status: 500 })
    }

    revalidatePublicPaths(['/', '/tentang'])
    return NextResponse.json({ success: true, [fieldName]: nextValue })
  }

  return { GET: handleGet, PUT: handlePut }
}
