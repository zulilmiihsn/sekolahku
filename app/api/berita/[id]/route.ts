import { type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { guardAdminRequest, parseValidatedBody } from '../../../utils/apiHelpers'
import { getCacheHeaders } from '../../../utils/cache'
import { logError } from '../../../utils/logger'
import { revalidatePublicPaths } from '../../../utils/revalidate'
import { supabaseAdmin } from '../../../utils/supabaseAdmin'
import { supabase } from '../../../utils/supabaseClient'
import { parsePositiveIntId } from '../../../utils/urlHelpers'

const updateBeritaSchema = z.object({
  judul: z.string().trim().min(2).max(200).optional(),
  deskripsi: z.string().trim().min(2).max(500).optional(),
  konten: z.string().trim().min(2).optional(),
  gambar: z.string().trim().optional(),
})

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const numericId = parsePositiveIntId(id)
  if (!numericId) {
    return NextResponse.json({ error: 'ID berita tidak valid' }, { status: 400 })
  }

  try {
    const { data, error } = await supabase
      .from('Berita')
      .select('id, judul, deskripsi, konten, gambar, tanggal, slug, views')
      .eq('id', numericId)
      .eq('status', 'published')
      .single()

    if (error) {
      const status = error.code === 'PGRST116' ? 404 : 500
      return NextResponse.json(
        { error: status === 404 ? 'Berita tidak ditemukan' : 'Gagal memuat berita' },
        { status }
      )
    }

    void Promise.resolve(
      supabaseAdmin.rpc('increment_view_count', { table_name: 'Berita', record_id: numericId })
    ).catch((err) => logError('Increment view count failed', String(err), 'API'))

    return NextResponse.json(data, { headers: getCacheHeaders('berita') })
  } catch (error) {
    logError(
      'Berita detail GET exception',
      error instanceof Error ? error.message : String(error),
      'API'
    )
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { response: authRes } = await guardAdminRequest(req)
  if (authRes) return authRes

  const { data: body, response } = await parseValidatedBody(req, updateBeritaSchema)
  if (response) return response

  const { id } = await params
  const numericId = parsePositiveIntId(id)
  if (!numericId) {
    return NextResponse.json({ error: 'ID berita tidak valid' }, { status: 400 })
  }

  const { data, error } = await supabaseAdmin
    .from('Berita')
    .update(body)
    .eq('id', numericId)
    .select('id, judul, deskripsi, gambar, tanggal, konten')

  if (error) {
    logError('Berita PUT error', error.message, 'API')
    return NextResponse.json({ error: 'Gagal memperbarui berita' }, { status: 500 })
  }

  if (!data || data.length === 0) {
    return NextResponse.json({ error: 'Berita tidak ditemukan' }, { status: 404 })
  }

  revalidatePublicPaths(['/', '/berita', `/berita/${numericId}`, '/sitemap.xml'])
  return NextResponse.json(data[0])
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { response: authRes } = await guardAdminRequest(req)
  if (authRes) return authRes

  const { id } = await params
  const numericId = parsePositiveIntId(id)
  if (!numericId) {
    return NextResponse.json({ error: 'ID berita tidak valid' }, { status: 400 })
  }

  const { error } = await supabaseAdmin.from('Berita').delete().eq('id', numericId)
  if (error) {
    logError('Berita DELETE error', error.message, 'API')
    return NextResponse.json({ error: 'Gagal menghapus berita' }, { status: 500 })
  }

  revalidatePublicPaths(['/', '/berita', `/berita/${numericId}`, '/sitemap.xml'])
  return NextResponse.json({ success: true })
}
