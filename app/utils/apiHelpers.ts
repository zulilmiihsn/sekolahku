/**
 * Shared request helpers for API route handlers: pagination clamping,
 * the admin guard, and Zod-validated JSON body parsing. Route handlers
 * compose these instead of re-implementing per-endpoint plumbing.
 */
import { type NextRequest, NextResponse } from 'next/server'
import type { ZodSchema } from 'zod'
import { guardAdmin } from './auth'
import type { JWTPayload } from './jwt'
import { checkDistributedRateLimit } from './rateLimit'

export function parsePagination(searchParams: URLSearchParams, defaultLimit = 12, maxLimit = 50) {
  const rawPage = Number.parseInt(searchParams.get('page') || '1', 10)
  const rawLimit = Number.parseInt(searchParams.get('limit') || String(defaultLimit), 10)

  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1
  const limit =
    Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, maxLimit) : defaultLimit
  const offset = (page - 1) * limit

  return { page, limit, offset }
}

const MUTATION_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

/**
 * Defense-in-depth CSRF guard complementing `SameSite=Strict` cookies.
 * Rejects cross-site browser mutations via `Sec-Fetch-Site` and `Origin` host match.
 */
export function guardSameOrigin(req: NextRequest): NextResponse | null {
  if (!MUTATION_METHODS.has(req.method.toUpperCase())) return null

  const secFetchSite = req.headers.get('sec-fetch-site')?.toLowerCase()
  if (secFetchSite && secFetchSite !== 'same-origin' && secFetchSite !== 'none') {
    return NextResponse.json({ error: 'Permintaan lintas origin ditolak' }, { status: 403 })
  }

  const origin = req.headers.get('origin')
  if (origin) {
    const expectedHost = (req.headers.get('host') || req.nextUrl.host).toLowerCase()
    try {
      const originHost = new URL(origin).host.toLowerCase()
      if (originHost !== expectedHost) {
        return NextResponse.json({ error: 'Origin permintaan tidak diizinkan' }, { status: 403 })
      }
    } catch {
      return NextResponse.json({ error: 'Header origin tidak valid' }, { status: 403 })
    }
  }

  return null
}

export async function guardAdminRequest(
  req: NextRequest
): Promise<{ user: JWTPayload; response: null } | { user: null; response: NextResponse }> {
  const csrfRes = guardSameOrigin(req)
  if (csrfRes) return { user: null, response: csrfRes }
  const limited = await checkDistributedRateLimit(req, 'admin', 60, 5 * 60 * 1000)
  if (limited) return { user: null, response: limited }
  return guardAdmin(req)
}

export async function parseValidatedBody<T>(
  req: NextRequest,
  schema: ZodSchema<T>
): Promise<{ data: T; response: null } | { data: null; response: NextResponse }> {
  let raw: unknown
  try {
    raw = await req.json()
  } catch {
    return {
      data: null,
      response: NextResponse.json({ error: 'Format JSON tidak valid' }, { status: 400 }),
    }
  }

  const parsed = schema.safeParse(raw)
  if (!parsed.success) {
    return {
      data: null,
      response: NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Data input tidak valid' },
        { status: 400 }
      ),
    }
  }

  return { data: parsed.data, response: null }
}

/**
 * Graceful degradation for public read endpoints: when the database is
 * unreachable, respond 200 with an empty/default payload marked with
 * `Cache-Control: no-store` (never cached by CDN) and `X-Degraded: 1`
 * (so `adminFetch` detects the outage and refuses to treat fallback
 * placeholders as editable database records).
 */
export function degradedResponse<T>(payload: T): NextResponse {
  return NextResponse.json(payload, {
    headers: {
      'Cache-Control': 'no-store',
      'X-Degraded': '1',
    },
  })
}
