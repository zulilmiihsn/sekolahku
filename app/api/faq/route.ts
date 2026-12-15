import { type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { degradedResponse, guardAdminRequest, parseValidatedBody } from '../../utils/apiHelpers'
import { getCacheHeaders } from '../../utils/cache'
import { DEFAULT_FAQ_ITEMS } from '../../utils/defaults'
import { logError } from '../../utils/logger'
import { revalidatePublicPaths } from '../../utils/revalidate'
import { getSettingValueResult, SETTING_KEYS, upsertSettings } from '../../utils/settingsStore'

export interface FaqItem {
  id: number
  q: string
  a: string
}

const DEFAULT_FAQ: FaqItem[] = DEFAULT_FAQ_ITEMS

const faqItemSchema = z.object({
  id: z.number().int().positive(),
  q: z.string().trim().min(1).max(300),
  a: z.string().trim().min(1).max(2000),
})

const faqBodySchema = z.union([z.array(faqItemSchema), z.object({ items: z.array(faqItemSchema) })])

export async function GET() {
  try {
    const { value: raw, error } = await getSettingValueResult(SETTING_KEYS.faqList)
    if (error) {
      logError('FAQ GET error', error, 'API')
      return degradedResponse(DEFAULT_FAQ)
    }
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) {
        return NextResponse.json(parsed, { headers: getCacheHeaders('settings') })
      }
    }
    return NextResponse.json(DEFAULT_FAQ, { headers: getCacheHeaders('settings') })
  } catch (error) {
    logError('FAQ GET exception', error instanceof Error ? error.message : String(error), 'API')
    return degradedResponse(DEFAULT_FAQ)
  }
}

export async function POST(req: NextRequest) {
  const { response: authRes } = await guardAdminRequest(req)
  if (authRes) return authRes

  const { data, response } = await parseValidatedBody(req, faqBodySchema)
  if (response) return response

  const items = Array.isArray(data) ? data : data.items
  const { error } = await upsertSettings([
    { key: SETTING_KEYS.faqList, value: JSON.stringify(items) },
  ])
  if (error) {
    logError('FAQ POST error', error, 'API')
    return NextResponse.json({ error: 'Gagal menyimpan FAQ' }, { status: 500 })
  }

  revalidatePublicPaths(['/tanya-jawab'])
  return NextResponse.json({ success: true, data: items })
}
