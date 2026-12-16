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

const TABLE = 'Ekstrakurikuler'
export const revalidate = 120

const createEkstraSchema = z.object({
  nama: z.string().trim().min(2, 'Nama ekstrakurikuler wajib diisi').max(150),
  deskripsi: z.string().trim().min(2, 'Deskripsi wajib diisi').max(1000),
  foto: z
    .union([z.string(), z.array(z.string())])
    .optional()
    .default([]),
  kategori: z.string().trim().max(80).optional(),
  jadwal: z.string().trim().max(120).optional(),
  pembina: z.string().trim().max(120).optional(),
})

const updateEkstraSchema = createEkstraSchema.partial().extend({
  id: z.union([z.number().int().positive(), z.string().min(1)]),
})

const deleteEkstraSchema = z.object({
  id: z.union([z.number().int().positive(), z.string().min(1)]),
})

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const { page, limit, offset } = parsePagination(searchParams, 20, 50)
  try {
    const category = searchParams.get('category')?.trim()
    const search = searchParams.get('search')?.trim()

    let query = supabase
      .from(TABLE)
      .select('id, nama, deskripsi, foto, kategori, jadwal, pembina', { count: 'exact' })
      .eq('status', 'active')
      .order('id', { ascending: true })
      .range(offset, offset + limit - 1)

    if (category) query = query.eq('kategori', category)
    if (search) query = query.textSearch('nama', search, { type: 'websearch' })

    const { data, error, count } = await query
    if (error) {
      logError('Ekstrakurikuler GET error', error.message, 'API')
      return degradedResponse({
        data: [],
        pagination: { page, limit, total: 0, totalPages: 0 },
      })
    }

    const ttl = search || category ? 60 : 120
    return NextResponse.json(
      {
        data: data || [],
        pagination: { page, limit, total: count || 0, totalPages: Math.ceil((count || 0) / limit) },
      },
      { headers: { 'Cache-Control': `public, s-maxage=${ttl}, stale-while-revalidate=${ttl}` } }
    )
  } catch (error) {
    logError(
      'Ekstrakurikuler GET exception',
      error instanceof Error ? error.message : String(error),
      'API'
    )
    return degradedResponse({ data: [], pagination: { page, limit, total: 0, totalPages: 0 } })
  }
}

export async function POST(req: NextRequest) {
  const { response: authRes } = await guardAdminRequest(req)
  if (authRes) return authRes

  const { data: body, response } = await parseValidatedBody(req, createEkstraSchema)
  if (response) return response

  const { data, error } = await supabaseAdmin
    .from(TABLE)
    .insert([body])
    .select('id, nama, deskripsi, foto, kategori, jadwal, pembina')

  if (error) {
    logError('Ekstrakurikuler POST error', error.message, 'API')
    return NextResponse.json({ error: 'Gagal menambahkan ekstrakurikuler' }, { status: 500 })
  }
  revalidatePublicPaths(['/', '/ekstrakurikuler'])
  return NextResponse.json(data?.[0] || {}, { status: 201 })
}

export async function PUT(req: NextRequest) {
  const { response: authRes } = await guardAdminRequest(req)
  if (authRes) return authRes

  const { data: body, response } = await parseValidatedBody(req, updateEkstraSchema)
  if (response) return response

  const { id, ...fields } = body
  const { data, error } = await supabaseAdmin
    .from(TABLE)
    .update(fields)
    .eq('id', id)
    .select('id, nama, deskripsi, foto, kategori, jadwal, pembina')

  if (error) {
    logError('Ekstrakurikuler PUT error', error.message, 'API')
    return NextResponse.json({ error: 'Gagal memperbarui ekstrakurikuler' }, { status: 500 })
  }
  revalidatePublicPaths(['/', '/ekstrakurikuler'])
  return NextResponse.json(data?.[0] || {})
}

export async function DELETE(req: NextRequest) {
  const { response: authRes } = await guardAdminRequest(req)
  if (authRes) return authRes

  const idFromQuery = new URL(req.url).searchParams.get('id')
  let id: string | number | null = idFromQuery
  if (!id) {
    const { data, response } = await parseValidatedBody(req, deleteEkstraSchema)
    if (response) return response
    id = data.id
  }

  const { error } = await supabaseAdmin.from(TABLE).delete().eq('id', id)
  if (error) {
    logError('Ekstrakurikuler DELETE error', error.message, 'API')
    return NextResponse.json({ error: 'Gagal menghapus ekstrakurikuler' }, { status: 500 })
  }
  revalidatePublicPaths(['/', '/ekstrakurikuler'])
  return NextResponse.json({ success: true })
}
