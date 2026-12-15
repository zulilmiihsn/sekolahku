import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { supabaseAdmin } from '../../utils/supabaseClient'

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
  alamatOrangTua: z.string().trim().max(500).optional().default('')
})

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('Pendaftaran')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data || [])
  } catch (error) {
    console.error('Pendaftaran GET error:', error)
    return NextResponse.json({ error: 'Gagal memuat data pendaftaran' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const raw = await req.json()
    const parsed = pendaftaranSchema.safeParse(raw)

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || 'Data pendaftaran tidak valid'
      return NextResponse.json({ error: firstIssue }, { status: 400 })
    }

    const d = parsed.data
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
      status: 'pending'
    }

    const { data, error } = await supabaseAdmin
      .from('Pendaftaran')
      .insert([payload])
      .select()

    if (error) {
      console.error('Pendaftaran POST error:', error.message)
      return NextResponse.json({ error: 'Gagal menyimpan pendaftaran: ' + error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, data: data?.[0] || payload }, { status: 201 })
  } catch (error) {
    console.error('Pendaftaran POST exception:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}
