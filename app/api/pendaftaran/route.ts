import { type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { guardAdminRequest, parsePagination, parseValidatedBody } from '../../utils/apiHelpers'
import { logError } from '../../utils/logger'
import { rateLimits } from '../../utils/rateLimit'
import { supabaseAdmin } from '../../utils/supabaseAdmin'

const pendaftaranSchema = z.object({
  namaLengkap: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter').max(150),
  email: z.string().trim().email('Format email tidak valid').max(150),
  telepon: z.string().trim().min(8, 'Nomor telepon tidak valid').max(30),
  alamat: z.string().trim().min(5, 'Alamat minimal 5 karakter').max(500),
  tanggalLahir: z.string().trim().min(4, 'Tanggal lahir wajib diisi').max(30),
  asalSekolah: z.string().trim().max(150).optional().default(''),
  namaOrangTua: z.string().trim().min(2, 'Nama orang tua wajib diisi').max(150),
  teleponOrangTua: z.string().trim().min(8, 'Nomor telepon orang tua tidak valid').max(30),
  pekerjaanOrangTua: z.string().trim().max(150).optional().default(''),
  alamatOrangTua: z.string().trim().max(500).optional().default(''),
})

export async function GET(req: NextRequest) {
  const { response } = await guardAdminRequest(req)
  if (response) return response

  try {
    const { limit, offset } = parsePagination(new URL(req.url).searchParams, 50, 100)
    const { data, error } = await supabaseAdmin
      .from('Pendaftaran')
      .select(
        'id, nama_lengkap, email, telepon, alamat, tanggal_lahir, asal_sekolah, nama_orang_tua, telepon_orang_tua, pekerjaan_orang_tua, alamat_orang_tua, status, created_at'
      )
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) {
      logError('Pendaftaran GET error', error.message, 'API')
      return NextResponse.json({ error: 'Gagal memuat data pendaftaran' }, { status: 500 })
    }

    return NextResponse.json(data || [])
  } catch (error) {
    logError(
      'Pendaftaran GET exception',
      error instanceof Error ? error.message : String(error),
      'API'
    )
    return NextResponse.json({ error: 'Gagal memuat data pendaftaran' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const limited = rateLimits.pendaftaran(req)
  if (limited) return limited

  const { data: d, response } = await parseValidatedBody(req, pendaftaranSchema)
  if (response) return response

  try {
    const payload = {
      nama_lengkap: d.namaLengkap,
      email: d.email,
      telepon: d.telepon,
      alamat: d.alamat,
      tanggal_lahir: d.tanggalLahir,
      asal_sekolah: d.asalSekolah,
      nama_orang_tua: d.namaOrangTua,
      telepon_orang_tua: d.teleponOrangTua,
      pekerjaan_orang_tua: d.pekerjaanOrangTua,
      alamat_orang_tua: d.alamatOrangTua,
      status: 'pending',
    }

    const { data, error } = await supabaseAdmin
      .from('Pendaftaran')
      .insert([payload])
      .select('id, nama_lengkap, email, status, created_at')

    if (error) {
      logError('Pendaftaran POST error', error.message, 'API')
      return NextResponse.json({ error: 'Gagal menyimpan pendaftaran' }, { status: 500 })
    }

    return NextResponse.json({ success: true, data: data?.[0] || payload }, { status: 201 })
  } catch (error) {
    logError(
      'Pendaftaran POST exception',
      error instanceof Error ? error.message : String(error),
      'API'
    )
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}
