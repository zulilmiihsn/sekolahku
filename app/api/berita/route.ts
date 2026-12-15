import { type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import {
  degradedResponse,
  guardAdminRequest,
  parsePagination,
  parseValidatedBody,
} from '../../utils/apiHelpers'
import { getCacheHeaders } from '../../utils/cache'
import { logError } from '../../utils/logger'
import { revalidatePublicPaths } from '../../utils/revalidate'
import { supabaseAdmin } from '../../utils/supabaseAdmin'
import { supabase } from '../../utils/supabaseClient'

export const revalidate = 300

const createBeritaSchema = z.object({
  judul: z.string().trim().min(2, 'Judul wajib diisi').max(200),
  deskripsi: z.string().trim().min(2, 'Deskripsi wajib diisi').max(500),
  konten: z.string().trim().min(2, 'Konten wajib diisi'),
  gambar: z.string().trim().optional().default(''),
  tanggal: z.string().trim().optional(),
})

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const { page, limit, offset } = parsePagination(searchParams, 10, 50)
  try {
    const search = searchParams.get('search')?.trim()
    const featured = searchParams.get('featured')

    let query = supabase
      .from('Berita')
      .select('id, judul, deskripsi, gambar, tanggal, slug, views', { count: 'exact' })
      .eq('status', 'published')
      .order('tanggal', { ascending: false })
      .range(offset, offset + limit - 1)

    if (featured === 'true') {
      query = query.eq('featured', true)
    }
    if (search) {
      query = query.textSearch('judul', search, { type: 'websearch' })
    }

    const { data, error, count } = await query
    if (error) {
      logError('Berita GET error', error.message, 'API')
      return degradedResponse({
        data: [],
        pagination: { page, limit, total: 0, totalPages: 0 },
      })
    }

    const ttl = search || featured ? 60 : 300
    return NextResponse.json(
      {
        data: data || [],
        pagination: {
          page,
          limit,
          total: count || 0,
          totalPages: Math.ceil((count || 0) / limit),
        },
      },
      { headers: { 'Cache-Control': `public, s-maxage=${ttl}, stale-while-revalidate=${ttl}` } }
    )
  } catch (error) {
    logError('Berita GET exception', error instanceof Error ? error.message : String(error), 'API')
    return degradedResponse({ data: [], pagination: { page, limit, total: 0, totalPages: 0 } })
  }
}

export async function POST(req: NextRequest) {
  const { response: authRes } = await guardAdminRequest(req)
  if (authRes) return authRes

  const { data: body, response } = await parseValidatedBody(req, createBeritaSchema)
  if (response) return response

  const { data, error } = await supabaseAdmin
    .from('Berita')
    .insert([
      {
        judul: body.judul,
        deskripsi: body.deskripsi,
        gambar: body.gambar,
        tanggal: body.tanggal || new Date().toISOString(),
        konten: body.konten,
      },
    ])
    .select('id, judul, deskripsi, gambar, tanggal, konten')

  if (error) {
    logError('Berita POST error', error.message, 'API')
    return NextResponse.json({ error: 'Gagal menambahkan berita' }, { status: 500 })
  }

  revalidatePublicPaths(['/', '/berita', '/sitemap.xml'])
  return NextResponse.json(data?.[0] || {}, { status: 201, headers: getCacheHeaders('berita') })
}
