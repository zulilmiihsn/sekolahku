import { type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { guardAdminRequest, parseValidatedBody } from '../../utils/apiHelpers'
import { logError } from '../../utils/logger'
import { checkDistributedRateLimit } from '../../utils/rateLimit'
import { supabaseAdmin } from '../../utils/supabaseAdmin'

const createPesanSchema = z.object({
  nama: z.string().trim().min(2, 'Nama minimal 2 karakter').max(120),
  kontak: z.string().trim().min(5, 'Email atau nomor telepon wajib diisi').max(150),
  kategori: z.enum(['ppdb', 'akademik', 'saran', 'pengaduan', 'umum']).default('umum'),
  subjek: z.string().trim().min(3, 'Subjek minimal 3 karakter').max(160),
  isi: z.string().trim().min(10, 'Isi pesan minimal 10 karakter').max(2000),
  _hp: z.string().optional().default(''),
})

const patchPesanSchema = z.object({
  id: z.coerce.number().int().positive(),
  status: z.enum(['baru', 'dibaca', 'selesai']),
  catatan_admin: z.string().trim().max(500).optional(),
})

const deletePesanSchema = z.object({
  id: z.coerce.number().int().positive(),
})

export async function POST(req: NextRequest) {
  const rateRes = await checkDistributedRateLimit(req, 'pesan', 5, 10 * 60 * 1000)
  if (rateRes) return rateRes

  const { data: body, response } = await parseValidatedBody(req, createPesanSchema)
  if (response) return response

  // Silent accept for bots filling the hidden honeypot field
  if (body._hp && body._hp.trim().length > 0) {
    return NextResponse.json({ message: 'Pesan Anda berhasil dikirim.' }, { status: 201 })
  }

  try {
    const { data, error } = await supabaseAdmin
      .from('Pesan')
      .insert([
        {
          nama: body.nama,
          kontak: body.kontak,
          kategori: body.kategori,
          subjek: body.subjek,
          isi: body.isi,
          status: 'baru',
        },
      ])
      .select('id, created_at')
      .single()

    if (error) {
      logError('Pesan POST insert error', error.message, 'API')
      return NextResponse.json(
        { error: 'Gagal menyimpan pesan. Pastikan tabel Pesan sudah disiapkan.' },
        { status: 500 }
      )
    }

    return NextResponse.json(
      {
        id: data.id,
        message: 'Terima kasih, pesan Anda telah diterima dan akan segera ditindaklanjuti.',
      },
      { status: 201 }
    )
  } catch (error) {
    logError('Pesan POST exception', error instanceof Error ? error.message : String(error), 'API')
    return NextResponse.json({ error: 'Terjadi kesalahan saat mengirim pesan.' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  const { response: authRes } = await guardAdminRequest(req)
  if (authRes) return authRes

  try {
    const status = new URL(req.url).searchParams.get('status')?.trim()
    let query = supabaseAdmin
      .from('Pesan')
      .select('id, nama, kontak, kategori, subjek, isi, status, catatan_admin, created_at')
      .order('created_at', { ascending: false })
      .limit(200)

    if (status && ['baru', 'dibaca', 'selesai'].includes(status)) {
      query = query.eq('status', status)
    }

    const { data, error } = await query
    if (error) {
      logError('Pesan GET error', error.message, 'API')
      return NextResponse.json({ error: 'Gagal memuat kotak pesan.' }, { status: 500 })
    }

    return NextResponse.json(data || [], { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    logError('Pesan GET exception', error instanceof Error ? error.message : String(error), 'API')
    return NextResponse.json({ error: 'Gagal memuat kotak pesan.' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  const { response: authRes } = await guardAdminRequest(req)
  if (authRes) return authRes

  const { data: body, response } = await parseValidatedBody(req, patchPesanSchema)
  if (response) return response

  try {
    const updatePayload: { status: string; catatan_admin?: string } = { status: body.status }
    if (body.catatan_admin !== undefined) {
      updatePayload.catatan_admin = body.catatan_admin
    }

    const { data, error } = await supabaseAdmin
      .from('Pesan')
      .update(updatePayload)
      .eq('id', body.id)
      .select('id, nama, kontak, kategori, subjek, isi, status, catatan_admin, created_at')
      .single()

    if (error) {
      const status = error.code === 'PGRST116' ? 404 : 500
      logError('Pesan PATCH error', error.message, 'API')
      return NextResponse.json(
        { error: status === 404 ? 'Pesan tidak ditemukan.' : 'Gagal memperbarui status pesan.' },
        { status }
      )
    }

    return NextResponse.json(data)
  } catch (error) {
    logError('Pesan PATCH exception', error instanceof Error ? error.message : String(error), 'API')
    return NextResponse.json({ error: 'Gagal memperbarui status pesan.' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const { response: authRes } = await guardAdminRequest(req)
  if (authRes) return authRes

  const { data: body, response } = await parseValidatedBody(req, deletePesanSchema)
  if (response) return response

  try {
    const { error } = await supabaseAdmin.from('Pesan').delete().eq('id', body.id)
    if (error) {
      logError('Pesan DELETE error', error.message, 'API')
      return NextResponse.json({ error: 'Gagal menghapus pesan.' }, { status: 500 })
    }
    return NextResponse.json({ message: 'Pesan berhasil dihapus.' })
  } catch (error) {
    logError(
      'Pesan DELETE exception',
      error instanceof Error ? error.message : String(error),
      'API'
    )
    return NextResponse.json({ error: 'Gagal menghapus pesan.' }, { status: 500 })
  }
}
