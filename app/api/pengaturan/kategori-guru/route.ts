import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '../../../utils/supabaseClient'

const DEFAULT_KATEGORI = [
  {
    id: 1,
    key: 'guru',
    label: 'Guru',
    deskripsi: 'Tenaga pendidik yang mengajar mata pelajaran',
    warna: '#3B82F6'
  },
  {
    id: 2,
    key: 'staff',
    label: 'Staff',
    deskripsi: 'Tenaga kependidikan yang mendukung operasional sekolah',
    warna: '#10B981'
  },
  {
    id: 3,
    key: 'kepala_sekolah',
    label: 'Kepala Sekolah',
    deskripsi: 'Pimpinan tertinggi di sekolah',
    warna: '#F59E0B'
  },
  {
    id: 4,
    key: 'wakil_kepala',
    label: 'Wakil Kepala Sekolah',
    deskripsi: 'Wakil pimpinan sekolah',
    warna: '#8B5CF6'
  }
]

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('Setting')
      .select('value')
      .eq('key', 'kategori_guru')
      .maybeSingle()

    if (!error && data?.value) {
      const parsed = JSON.parse(data.value)
      if (Array.isArray(parsed) && parsed.length > 0) {
        return NextResponse.json(parsed)
      }
    }

    return NextResponse.json(DEFAULT_KATEGORI)
  } catch (error) {
    console.error('Error fetching kategori guru:', error)
    return NextResponse.json(DEFAULT_KATEGORI)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const kategori = Array.isArray(body) ? body : body.kategori

    if (!Array.isArray(kategori)) {
      return NextResponse.json({ error: 'Format kategori harus berupa array' }, { status: 400 })
    }

    const value = JSON.stringify(kategori)
    const { data: existing } = await supabase
      .from('Setting')
      .select('id')
      .eq('key', 'kategori_guru')
      .maybeSingle()

    if (existing) {
      const { error } = await supabase
        .from('Setting')
        .update({ value, updated_at: new Date().toISOString() })
        .eq('key', 'kategori_guru')

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
      }
    } else {
      const { error } = await supabase
        .from('Setting')
        .insert([{ key: 'kategori_guru', value }])

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
      }
    }

    return NextResponse.json({ success: true, data: kategori })
  } catch (error) {
    console.error('Error saving kategori guru:', error)
    return NextResponse.json({ error: 'Gagal menyimpan kategori guru' }, { status: 500 })
  }
}
