import { NextRequest, NextResponse } from 'next/server'

interface RateLimitEntry {
  count: number
  resetTime: number
}

const MAX_STORE_ENTRIES = 10_000
const rateLimitMap = new Map<string, RateLimitEntry>()

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first
  }
  return req.ip || req.headers.get('x-real-ip') || 'unknown'
}

export function rateLimit(scope: string, maxRequests: number, windowMs: number) {
  return (req: NextRequest): NextResponse | null => {
    const now = Date.now()

    if (rateLimitMap.size > MAX_STORE_ENTRIES) {
      for (const [key, entry] of rateLimitMap.entries()) {
        if (entry.resetTime <= now) {
          rateLimitMap.delete(key)
        }
      }
    }

    const key = `${scope}:${getClientIp(req)}`
    const current = rateLimitMap.get(key)

    if (!current || current.resetTime <= now) {
      rateLimitMap.set(key, { count: 1, resetTime: now + windowMs })
      return null
    }

    if (current.count >= maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((current.resetTime - now) / 1000))
      return NextResponse.json(
        { error: 'Terlalu banyak permintaan. Coba lagi nanti.', retryAfter: retryAfterSec },
        {
          status: 429,
          headers: {
            'Retry-After': String(retryAfterSec),
            'X-RateLimit-Limit': String(maxRequests),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': new Date(current.resetTime).toISOString(),
          },
        }
      )
    }

    current.count += 1
    return null
  }
}

export const rateLimits = {
  api: rateLimit('api', 100, 15 * 60 * 1000),
  login: rateLimit('login', 5, 15 * 60 * 1000),
  refresh: rateLimit('refresh', 20, 15 * 60 * 1000),
  pendaftaran: rateLimit('pendaftaran', 10, 15 * 60 * 1000),
  admin: rateLimit('admin', 60, 5 * 60 * 1000),
}
