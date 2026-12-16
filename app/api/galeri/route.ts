import { type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import {
  degradedResponse,
  guardAdminRequest,
  parsePagination,
  parseValidatedBody,
} from '../../utils/apiHelpers'
import { logError } from '../../utils/logger'
import { revalidatePublicPaths } from '../../utils/revalidate'
import { supabaseAdmin } from '../../utils/supabaseAdmin'
import { supabase } from '../../utils/supabaseClient'

export const revalidate = 300

const deleteGaleriSchema = z.object({
  path: z.string().trim().min(1, 'Path gambar wajib diisi').max(500),
})

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const { page, limit, offset } = parsePagination(searchParams, 20, 50)
  try {
    const category = searchParams.get('category')?.trim()
    const search = searchParams.get('search')?.trim()

    let query = supabase
      .from('Galeri')
      .select('id, judul, deskripsi, foto, kategori, tanggal', { count: 'exact' })
      .eq('status', 'published')
      .order('tanggal', { ascending: false })
      .range(offset, offset + limit - 1)

    if (category) query = query.eq('kategori', category)
    if (search) query = query.textSearch('judul', search, { type: 'websearch' })

    const { data, error, count } = await query
    if (error) {
      logError('Galeri GET error', error.message, 'API')
      return degradedResponse({
        data: [],
        pagination: { page, limit, total: 0, totalPages: 0 },
      })
    }

    const ttl = search || category ? 60 : 300
    return NextResponse.json(
      {
        data: data || [],
        pagination: { page, limit, total: count || 0, totalPages: Math.ceil((count || 0) / limit) },
      },
      { headers: { 'Cache-Control': `public, s-maxage=${ttl}, stale-while-revalidate=${ttl}` } }
    )
  } catch (error) {
    logError('Galeri GET exception', error instanceof Error ? error.message : String(error), 'API')
    return degradedResponse({ data: [], pagination: { page, limit, total: 0, totalPages: 0 } })
  }
}

export async function DELETE(req: NextRequest) {
  const { response: authRes } = await guardAdminRequest(req)
  if (authRes) return authRes

  const { data: body, response } = await parseValidatedBody(req, deleteGaleriSchema)
  if (response) return response

  if (body.path.includes('..') || body.path.startsWith('/')) {
    return NextResponse.json({ error: 'Path gambar tidak valid' }, { status: 400 })
  }

  const { error } = await supabaseAdmin.storage.from('galeri').remove([body.path])
  if (error) {
    logError('Galeri DELETE error', error.message, 'API')
    return NextResponse.json({ error: 'Gagal menghapus gambar' }, { status: 500 })
  }
  revalidatePublicPaths(['/', '/galeri'])
  return NextResponse.json({ success: true })
}
