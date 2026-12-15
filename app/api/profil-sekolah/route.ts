import { type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { degradedResponse, guardAdminRequest, parseValidatedBody } from '../../utils/apiHelpers'
import { getCacheHeaders } from '../../utils/cache'
import { logError } from '../../utils/logger'
import { revalidatePublicPaths } from '../../utils/revalidate'
import { supabaseAdmin } from '../../utils/supabaseAdmin'
import { supabase } from '../../utils/supabaseClient'

const DEFAULT_PROFIL = [
  {
    id: 1,
    section: 'tentang',
    konten: JSON.stringify({
      sejarah:
        'Sekolah Modern didirikan pada tahun 2010 dengan visi menjadi lembaga pendidikan yang unggul dalam membentuk generasi yang berkarakter, berprestasi, dan berakhlak mulia.',
      visi: 'Menjadi sekolah unggulan yang menghasilkan lulusan berkarakter, berprestasi, dan siap menghadapi tantangan masa depan',
      misi: [
        'Menyelenggarakan pendidikan berkualitas tinggi dengan kurikulum yang relevan dan inovatif',
        'Mengembangkan karakter dan akhlak mulia pada setiap peserta didik',
        'Menyediakan fasilitas pembelajaran yang modern dan mendukung',
        'Membangun kerjasama yang baik dengan orang tua dan masyarakat',
        'Mengembangkan potensi peserta didik secara optimal melalui berbagai program unggulan',
      ],
      nilai: ['Integritas', 'Kreativitas', 'Kerjasama', 'Disiplin', 'Respek', 'Excellence'],
    }),
  },
]

const profilSchema = z.object({
  section: z.string().trim().min(1).max(60),
  konten: z.union([z.string(), z.record(z.string(), z.unknown())]),
})

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('ProfilSekolah')
      .select('id, section, konten, updated_at')
      .order('id', { ascending: true })

    if (error) {
      logError('ProfilSekolah GET error', error.message, 'API')
      return degradedResponse(DEFAULT_PROFIL)
    }

    if (!data || data.length === 0) {
      return NextResponse.json(DEFAULT_PROFIL, { headers: getCacheHeaders('profil') })
    }

    return NextResponse.json(data, { headers: getCacheHeaders('profil') })
  } catch (error) {
    logError(
      'ProfilSekolah GET exception',
      error instanceof Error ? error.message : String(error),
      'API'
    )
    return degradedResponse(DEFAULT_PROFIL)
  }
}

export async function POST(req: NextRequest) {
  const { response: authRes } = await guardAdminRequest(req)
  if (authRes) return authRes

  const { data: body, response } = await parseValidatedBody(req, profilSchema)
  if (response) return response

  try {
    const kontenStr = typeof body.konten === 'string' ? body.konten : JSON.stringify(body.konten)

    const { data: existing } = await supabaseAdmin
      .from('ProfilSekolah')
      .select('id')
      .eq('section', body.section)
      .maybeSingle()

    if (existing) {
      const { data, error } = await supabaseAdmin
        .from('ProfilSekolah')
        .update({ konten: kontenStr, updated_at: new Date().toISOString() })
        .eq('id', existing.id)
        .select('id, section, konten, updated_at')

      if (error) {
        logError('ProfilSekolah UPDATE error', error.message, 'API')
        return NextResponse.json({ error: 'Gagal memperbarui profil sekolah' }, { status: 500 })
      }
      revalidatePublicPaths(['/', '/tentang'])
      return NextResponse.json(data?.[0] || { success: true })
    }

    const { data, error } = await supabaseAdmin
      .from('ProfilSekolah')
      .insert([{ section: body.section, konten: kontenStr }])
      .select('id, section, konten, updated_at')

    if (error) {
      logError('ProfilSekolah INSERT error', error.message, 'API')
      return NextResponse.json({ error: 'Gagal menyimpan profil sekolah' }, { status: 500 })
    }
    revalidatePublicPaths(['/', '/tentang'])
    return NextResponse.json(data?.[0] || { success: true }, { status: 201 })
  } catch (error) {
    logError(
      'ProfilSekolah POST error',
      error instanceof Error ? error.message : String(error),
      'API'
    )
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}
