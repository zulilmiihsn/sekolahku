import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '../../utils/supabaseClient'

export interface FaqItem {
  id: number
  q: string
  a: string
}

const DEFAULT_FAQ: FaqItem[] = [
  { id: 1, q: 'Bagaimana cara mendaftar?', a: 'Silakan kunjungi halaman Pendaftaran dan isi formulir yang tersedia.' },
  { id: 2, q: 'Apakah ada beasiswa?', a: 'Ya, tersedia program beasiswa untuk siswa berprestasi dan kurang mampu.' },
  { id: 3, q: 'Dimana lokasi sekolah?', a: 'Sekolah Modern berlokasi di pusat kota dengan akses mudah.' }
]

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('Setting')
      .select('value')
      .eq('key', 'faq_list')
      .maybeSingle()

    if (!error && data?.value) {
      const parsed = JSON.parse(data.value)
      if (Array.isArray(parsed) && parsed.length > 0) {
        return NextResponse.json(parsed)
      }
    }

    return NextResponse.json(DEFAULT_FAQ)
  } catch (error) {
    console.error('FAQ GET error:', error)
    return NextResponse.json(DEFAULT_FAQ)
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const items = Array.isArray(body) ? body : body.items

    if (!Array.isArray(items)) {
      return NextResponse.json({ error: 'Format FAQ harus berupa array' }, { status: 400 })
    }

    const value = JSON.stringify(items)
    const { data: existing } = await supabase
      .from('Setting')
      .select('id')
      .eq('key', 'faq_list')
      .maybeSingle()

    if (existing) {
      const { error } = await supabase
        .from('Setting')
        .update({ value, updated_at: new Date().toISOString() })
        .eq('key', 'faq_list')
      if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    } else {
      const { error } = await supabase
        .from('Setting')
        .insert([{ key: 'faq_list', value }])
      if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, data: items })
  } catch (error) {
    console.error('FAQ POST error:', error)
    return NextResponse.json({ error: 'Gagal menyimpan FAQ' }, { status: 500 })
  }
}
