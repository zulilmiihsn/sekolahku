import { type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { degradedResponse, guardAdminRequest, parseValidatedBody } from '../../../utils/apiHelpers'
import { getCacheHeaders } from '../../../utils/cache'
import { DEFAULT_IDENTITAS_SEKOLAH, type IdentitasSekolah } from '../../../utils/defaults'
import { logError } from '../../../utils/logger'
import { revalidatePublicPaths } from '../../../utils/revalidate'
import { getSettingValueResult, SETTING_KEYS, upsertSettings } from '../../../utils/settingsStore'
import { isSafeExternalUrl, isSafeUrl } from '../../../utils/urlHelpers'

const optionalSafeUrlSchema = z
  .string()
  .trim()
  .max(500)
  .default('')
  .refine((u) => u === '' || isSafeUrl(u), {
    message: 'URL harus berupa path lokal (/...) atau https:// yang valid',
  })

const requiredSafeUrlSchema = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine((u) => isSafeUrl(u), {
    message: 'URL dokumen harus diawali / atau https://',
  })

const agendaItemSchema = z.object({
  id: z.string().min(1).max(60),
  judul: z.string().trim().min(1).max(160),
  tanggal: z.string().trim().min(1).max(80),
  kategori: z.string().trim().min(1).max(60),
  keterangan: z.string().trim().max(400).optional().default(''),
})

const dokumenItemSchema = z.object({
  id: z.string().min(1).max(60),
  judul: z.string().trim().min(1).max(160),
  kategori: z.string().trim().min(1).max(60),
  ukuran: z.string().trim().max(60).optional().default(''),
  url: requiredSafeUrlSchema,
})

const testimoniItemSchema = z.object({
  id: z.string().min(1).max(60),
  nama: z.string().trim().min(1).max(120),
  peran: z.string().trim().min(1).max(120),
  isi: z.string().trim().min(5).max(600),
})

const strukturNodeSchema = z.object({
  id: z.string().trim().min(1).max(60),
  jabatan: z.string().trim().min(1).max(140),
  nama: z.string().trim().min(1).max(140),
  parentId: z.string().trim().max(60).nullable().default(null),
  foto: optionalSafeUrlSchema.optional().default(''),
})

const optionalHexColorSchema = z
  .string()
  .trim()
  .default('')
  .refine((c) => c === '' || /^#[0-9a-fA-F]{6}$/.test(c), {
    message: 'Format warna harus heksadesimal #RRGGBB (contoh: #005a9c)',
  })

const optionalHttpUrlSchema = z
  .string()
  .trim()
  .max(300)
  .default('')
  .refine((u) => u === '' || isSafeExternalUrl(u), {
    message: 'URL media sosial harus diawali https:// atau http://',
  })

const pilarBerandaSchema = z.object({
  id: z.enum(['guru', 'fasilitas', 'prestasi', 'ekstrakurikuler']),
  href: requiredSafeUrlSchema,
  judul: z.string().trim().min(1).max(80),
  deskripsi: z.string().trim().min(1).max(240),
})

const identitasSchema = z.object({
  npsn: z.string().trim().max(30).default(''),
  akreditasi: z.string().trim().max(60).default(''),
  tahunAkreditasi: z.string().trim().max(10).default(''),
  kurikulum: z.string().trim().max(100).default(''),
  whatsapp: z.string().trim().max(30).default(''),
  instagram: optionalHttpUrlSchema,
  facebook: optionalHttpUrlSchema,
  youtube: optionalHttpUrlSchema,
  kepsekNama: z.string().trim().max(150).default(''),
  kepsekJabatan: z.string().trim().max(100).default('Kepala Sekolah'),
  kepsekSambutan: z.string().trim().max(2000).default(''),
  kepsekFoto: optionalSafeUrlSchema,
  logoUrl: optionalSafeUrlSchema,
  heroMediaUrl: optionalSafeUrlSchema,
  heroJudul: z.string().trim().max(140).default(''),
  heroSubjudul: z.string().trim().max(400).default(DEFAULT_IDENTITAS_SEKOLAH.heroSubjudul),
  heroCtaUtamaTeks: z.string().trim().max(80).default(''),
  heroCtaUtamaLink: optionalSafeUrlSchema.default('/pendaftaran'),
  heroCtaSekunderTeks: z.string().trim().max(80).default('Tentang Sekolah'),
  heroCtaSekunderLink: optionalSafeUrlSchema.default('/tentang'),
  berandaProfilJudul: z.string().trim().max(100).default('Mengenal Sekolah Kami'),
  berandaPilar: z.array(pilarBerandaSchema).max(4).default(DEFAULT_IDENTITAS_SEKOLAH.berandaPilar),
  temaPrimary: optionalHexColorSchema,
  temaAccent: optionalHexColorSchema,
  temaDark: optionalHexColorSchema,
  petaGaya: z.enum(['tema', 'gelap', 'monokrom', 'standar']).default('tema'),
  pengumumanAktif: z.boolean().default(false),
  pengumumanTeks: z.string().trim().max(300).default(''),
  pengumumanLink: optionalSafeUrlSchema.default('/pendaftaran'),
  agenda: z.array(agendaItemSchema).max(30).default([]),
  dokumen: z.array(dokumenItemSchema).max(30).default([]),
  testimoni: z.array(testimoniItemSchema).max(20).default([]),
  struktur: z.array(strukturNodeSchema).max(60).default([]),
})

export async function GET() {
  try {
    const { value: raw, error } = await getSettingValueResult(SETTING_KEYS.identitasSekolah)
    if (error) {
      logError('Setting identitas GET error', error, 'API')
      return degradedResponse(DEFAULT_IDENTITAS_SEKOLAH)
    }

    if (raw) {
      const parsed = JSON.parse(raw) as Partial<IdentitasSekolah>
      return NextResponse.json(
        { ...DEFAULT_IDENTITAS_SEKOLAH, ...parsed },
        { headers: getCacheHeaders('settings') }
      )
    }

    return NextResponse.json(DEFAULT_IDENTITAS_SEKOLAH, { headers: getCacheHeaders('settings') })
  } catch (error) {
    logError(
      'Setting identitas GET exception',
      error instanceof Error ? error.message : String(error),
      'API'
    )
    return degradedResponse(DEFAULT_IDENTITAS_SEKOLAH)
  }
}

export async function POST(req: NextRequest) {
  const { response: authRes } = await guardAdminRequest(req)
  if (authRes) return authRes

  const { data: body, response } = await parseValidatedBody(req, identitasSchema)
  if (response) return response

  const { error } = await upsertSettings([
    { key: SETTING_KEYS.identitasSekolah, value: JSON.stringify(body) },
  ])
  if (error) {
    logError('Setting identitas POST error', error, 'API')
    return NextResponse.json({ error: 'Gagal menyimpan identitas sekolah' }, { status: 500 })
  }

  revalidatePublicPaths(['/'], 'layout')
  revalidatePublicPaths(['/opengraph-image', '/privasi', '/guru', '/dokumen'])
  return NextResponse.json({ success: true, data: body })
}
