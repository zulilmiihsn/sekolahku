import { type NextRequest, NextResponse } from 'next/server'
import { type ZodObject, type ZodRawShape, z } from 'zod'
import { guardAdminRequest, parseValidatedBody } from './apiHelpers'
import { type CacheContentType, getCacheHeaders } from './cache'
import { logError } from './logger'
import { supabaseAdmin } from './supabaseAdmin'
import { supabase } from './supabaseClient'

interface CrudRouteConfig<T extends ZodRawShape> {
  table: string
  columns: string
  cacheType: CacheContentType
  createSchema: ZodObject<T>
  orderBy?: string
  ascending?: boolean
  maxRows?: number
}

/**
 * Generates standardized, admin-guarded, Zod-validated CRUD route handlers
 * for a Supabase table, preventing mass assignment and boilerplate duplication.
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
  } = config

  const updateSchema = createSchema.partial().extend({
    id: z.union([z.number().int().positive(), z.string().min(1)]),
  })

  async function handleGet() {
    try {
      const { data, error } = await supabase
        .from(table)
        .select(columns)
        .order(orderBy, { ascending })
        .limit(maxRows)

      if (error) {
        logError(`${table} GET error`, error.message, 'API')
        return NextResponse.json({ error: `Gagal memuat ${table.toLowerCase()}` }, { status: 500 })
      }

      return NextResponse.json(data || [], { headers: getCacheHeaders(cacheType) })
    } catch (error) {
      logError(
        `${table} GET exception`,
        error instanceof Error ? error.message : String(error),
        'API'
      )
      return NextResponse.json({ error: `Gagal memuat ${table.toLowerCase()}` }, { status: 500 })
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

    return NextResponse.json({ success: true })
  }

  return { GET: handleGet, POST: handlePost, PUT: handlePut, DELETE: handleDelete }
}
