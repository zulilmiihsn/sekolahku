import { type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { degradedResponse, guardAdminRequest, parseValidatedBody } from '../../../utils/apiHelpers'
import { getCacheHeaders } from '../../../utils/cache'
import { logError } from '../../../utils/logger'
import { revalidatePublicPaths } from '../../../utils/revalidate'
import { getSettingValueResult, SETTING_KEYS, upsertSettings } from '../../../utils/settingsStore'

const DEFAULT_KATEGORI = [
  {
    id: 1,
    key: 'guru',
    label: 'Guru',
    deskripsi: 'Tenaga pendidik yang mengajar mata pelajaran',
    warna: '#3B82F6',
  },
  {
    id: 2,
    key: 'staff',
    label: 'Staff',
    deskripsi: 'Tenaga kependidikan yang mendukung operasional sekolah',
    warna: '#10B981',
  },
  {
    id: 3,
    key: 'kepala_sekolah',
    label: 'Kepala Sekolah',
    deskripsi: 'Pimpinan tertinggi di sekolah',
    warna: '#F59E0B',
  },
  {
    id: 4,
    key: 'wakil_kepala',
    label: 'Wakil Kepala Sekolah',
    deskripsi: 'Wakil pimpinan sekolah',
    warna: '#8B5CF6',
  },
]

const kategoriItemSchema = z.object({
  id: z.number().int().positive(),
  key: z.string().trim().min(1).max(60),
  label: z.string().trim().min(1).max(100),
  deskripsi: z.string().trim().max(300).optional().default(''),
  warna: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Format warna harus #RRGGBB')
    .optional()
    .default('#3B82F6'),
})

const kategoriBodySchema = z.union([
  z.array(kategoriItemSchema),
  z.object({ kategori: z.array(kategoriItemSchema) }),
])

export async function GET() {
  try {
    const { value: raw, error } = await getSettingValueResult(SETTING_KEYS.kategoriGuru)
    if (error) {
      logError('KategoriGuru GET error', error, 'API')
      return degradedResponse(DEFAULT_KATEGORI)
    }
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) {
        return NextResponse.json(parsed, { headers: getCacheHeaders('settings') })
      }
    }
    return NextResponse.json(DEFAULT_KATEGORI, { headers: getCacheHeaders('settings') })
  } catch (error) {
    logError(
      'KategoriGuru GET exception',
      error instanceof Error ? error.message : String(error),
      'API'
    )
    return degradedResponse(DEFAULT_KATEGORI)
  }
}

export async function POST(req: NextRequest) {
  const { response: authRes } = await guardAdminRequest(req)
  if (authRes) return authRes

  const { data, response } = await parseValidatedBody(req, kategoriBodySchema)
  if (response) return response

  const kategori = Array.isArray(data) ? data : data.kategori
  const { error } = await upsertSettings([
    { key: SETTING_KEYS.kategoriGuru, value: JSON.stringify(kategori) },
  ])
  if (error) {
    logError('KategoriGuru POST error', error, 'API')
    return NextResponse.json({ error: 'Gagal menyimpan kategori guru' }, { status: 500 })
  }

  revalidatePublicPaths(['/guru'])
  return NextResponse.json({ success: true, data: kategori })
}
