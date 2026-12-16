import { type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { parseValidatedBody } from '../../../utils/apiHelpers'
import { logError } from '../../../utils/logger'
import { formatRegistrationCode, parseRegistrationCode } from '../../../utils/pendaftaranHelpers'
import { checkDistributedRateLimit } from '../../../utils/rateLimit'
import { supabaseAdmin } from '../../../utils/supabaseAdmin'

const cekStatusSchema = z.object({
  kode: z.string().trim().min(5, 'Kode pendaftaran wajib diisi').max(30),
  email: z.string().trim().email('Format email tidak valid').max(150),
})

/**
 * Public PPDB registration status lookup. Requires BOTH registration code
 * and registered email to prevent enumeration, and returns minimal status
 * info without exposing parent phone/address PII.
 */
export async function POST(req: NextRequest) {
  const limited = await checkDistributedRateLimit(req, 'pendaftaran', 10, 15 * 60 * 1000)
  if (limited) return limited

  const { data: body, response } = await parseValidatedBody(req, cekStatusSchema)
  if (response) return response

  const id = parseRegistrationCode(body.kode)
  if (!id) {
    return NextResponse.json(
      { error: 'Format kode tidak valid (contoh: PPDB-2026-0001)' },
      { status: 400 }
    )
  }

  try {
    const { data, error } = await supabaseAdmin
      .from('Pendaftaran')
      .select('id, nama_lengkap, email, status, created_at')
      .eq('id', id)
      .maybeSingle()

    if (error) {
      logError('Pendaftaran cek POST error', error.message, 'API')
      return NextResponse.json({ error: 'Gagal memeriksa status pendaftaran' }, { status: 500 })
    }

    if (!data || data.email.trim().toLowerCase() !== body.email.trim().toLowerCase()) {
      return NextResponse.json(
        { error: 'Data pendaftaran tidak ditemukan. Periksa kode dan email Anda.' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        kode: formatRegistrationCode(data.id, data.created_at),
        namaLengkap: data.nama_lengkap,
        status: data.status,
        tanggalDaftar: data.created_at,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    )
  } catch (error) {
    logError(
      'Pendaftaran cek POST exception',
      error instanceof Error ? error.message : String(error),
      'API'
    )
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}
