import { type NextRequest, NextResponse } from 'next/server'
import { type ZodObject, type ZodRawShape, z } from 'zod'
import type { Database } from '../../types/database'
import { degradedResponse, guardAdminRequest, parseValidatedBody } from './apiHelpers'
import { requireAdmin } from './auth'
import { type CacheContentType, getCacheHeaders } from './cache'
import { logError } from './logger'
import { revalidateByContentType } from './revalidate'
import { supabaseAdmin } from './supabaseAdmin'
import { supabase } from './supabaseClient'

type PublicTableName = keyof Database['public']['Tables']

interface CrudRouteConfig<T extends ZodRawShape> {
  table: PublicTableName
  columns: string
  cacheType: CacheContentType
  createSchema: ZodObject<T>
  orderBy?: string
  ascending?: boolean
  maxRows?: number
  /** Optional equality filter applied to unauthenticated public GET queries (e.g. `{ column: 'aktif', value: true }`). */
  publicFilter?: { column: string; value: string | number | boolean }
}

/**
 * Generates standardized CRUD route handlers for a Supabase table.
 * Public GETs read through the anon client (respecting RLS) with optional
 * visibility filtering and degrade safely (`no-store`, `X-Degraded: 1`) on
 * DB errors. Mutations require admin auth + Zod validation and write via
 * the service-role client.
 */
export function createCrudHandlers<T extends ZodRawShape>(config: CrudRouteConfig<T>) {
  const {
    table,
    columns,
    cacheType,
    createSchema,
    orderBy = 'created_at',
    ascending = false,
    maxRows = 100,
    publicFilter,
  } = config

  const updateSchema = createSchema.partial().extend({
    id: z.union([z.number().int().positive(), z.string().min(1)]),
  })

  async function handleGet(req: NextRequest) {
    try {
      const wantsAll = new URL(req.url).searchParams.get('all') === '1'
      const includeAll = wantsAll && Boolean(await requireAdmin(req))

      // Public reads always go through the anon client so RLS policies are enforced.
      const baseQuery = supabase
        .from(table)
        .select(columns)
        .order(orderBy, { ascending })
        .limit(maxRows)

      const { data, error } =
        publicFilter && !includeAll
          ? await baseQuery.eq(publicFilter.column, publicFilter.value)
          : await baseQuery

      if (error) {
        logError(`${table} GET error`, error.message, 'API')
        return degradedResponse([])
      }

      return NextResponse.json(data || [], {
        headers: includeAll ? { 'Cache-Control': 'no-store' } : getCacheHeaders(cacheType),
      })
    } catch (error) {
      logError(
        `${table} GET exception`,
        error instanceof Error ? error.message : String(error),
        'API'
      )
      return degradedResponse([])
    }
  }

  async function handlePost(req: NextRequest) {
    const { response: authRes } = await guardAdminRequest(req)
    if (authRes) return authRes

    const { data: body, response } = await parseValidatedBody(req, createSchema)
    if (response) return response

    const { data, error } = await supabaseAdmin
      .from(table)
      .insert([body as Record<string, unknown>])
      .select(columns)

    if (error) {
      logError(`${table} POST error`, error.message, 'API')
      return NextResponse.json(
        { error: `Gagal menambahkan ${table.toLowerCase()}` },
        { status: 500 }
      )
    }

    revalidateByContentType(cacheType)
    return NextResponse.json(data?.[0] || {}, { status: 201 })
  }

  async function handlePut(req: NextRequest) {
    const { response: authRes } = await guardAdminRequest(req)
    if (authRes) return authRes

    const { data: body, response } = await parseValidatedBody(req, updateSchema)
    if (response) return response

    const { id, ...fields } = body as { id: string | number } & Record<string, unknown>
    const { data, error } = await supabaseAdmin
      .from(table)
      .update(fields)
      .eq('id', id)
      .select(columns)

    if (error) {
      logError(`${table} PUT error`, error.message, 'API')
      return NextResponse.json(
        { error: `Gagal memperbarui ${table.toLowerCase()}` },
        { status: 500 }
      )
    }

    revalidateByContentType(cacheType)
    return NextResponse.json(data?.[0] || {})
  }

  async function handleDelete(req: NextRequest) {
    const { response: authRes } = await guardAdminRequest(req)
    if (authRes) return authRes

    const id = new URL(req.url).searchParams.get('id')
    if (!id) {
      return NextResponse.json({ error: `ID ${table.toLowerCase()} wajib diisi` }, { status: 400 })
    }

    const { error } = await supabaseAdmin.from(table).delete().eq('id', id)
    if (error) {
      logError(`${table} DELETE error`, error.message, 'API')
      return NextResponse.json({ error: `Gagal menghapus ${table.toLowerCase()}` }, { status: 500 })
    }

    revalidateByContentType(cacheType)
    return NextResponse.json({ success: true })
  }

  return { GET: handleGet, POST: handlePost, PUT: handlePut, DELETE: handleDelete }
}
