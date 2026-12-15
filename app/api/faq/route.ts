import { type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { guardAdminRequest, parseValidatedBody } from '../../utils/apiHelpers'
import { getCacheHeaders } from '../../utils/cache'
import { logError } from '../../utils/logger'
import { getSettingValue, upsertSettings } from '../../utils/settingsStore'

export interface FaqItem {
  id: number
  q: string
  a: string
}

const DEFAULT_FAQ: FaqItem[] = [
  {
    id: 1,
    q: 'Bagaimana cara mendaftar?',
    a: 'Silakan kunjungi halaman Pendaftaran dan isi formulir yang tersedia.',
  },
  {
    id: 2,
    q: 'Apakah ada beasiswa?',
    a: 'Ya, tersedia program beasiswa untuk siswa berprestasi dan kurang mampu.',
  },
  {
    id: 3,
    q: 'Dimana lokasi sekolah?',
    a: 'Sekolah Modern berlokasi di pusat kota dengan akses mudah.',
  },
]

const faqItemSchema = z.object({
  id: z.number().int().positive(),
  q: z.string().trim().min(1).max(300),
  a: z.string().trim().min(1).max(2000),
})

const faqBodySchema = z.union([z.array(faqItemSchema), z.object({ items: z.array(faqItemSchema) })])

export async function GET() {
  try {
    const raw = await getSettingValue('faq_list')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) {
        return NextResponse.json(parsed, { headers: getCacheHeaders('settings') })
      }
    }
    return NextResponse.json(DEFAULT_FAQ, { headers: getCacheHeaders('settings') })
  } catch (error) {
    logError('FAQ GET error', error instanceof Error ? error.message : String(error), 'API')
    return NextResponse.json(DEFAULT_FAQ)
  }
}

export async function POST(req: NextRequest) {
  const { response: authRes } = await guardAdminRequest(req)
  if (authRes) return authRes

  const { data, response } = await parseValidatedBody(req, faqBodySchema)
  if (response) return response

  const items = Array.isArray(data) ? data : data.items
  const { error } = await upsertSettings([{ key: 'faq_list', value: JSON.stringify(items) }])
  if (error) {
    logError('FAQ POST error', error, 'API')
    return NextResponse.json({ error: 'Gagal menyimpan FAQ' }, { status: 500 })
  }

  return NextResponse.json({ success: true, data: items })
}
