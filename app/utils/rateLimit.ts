/**
 * Scoped rate limiting. Each sensitive action (login, pendaftaran,
 * uploads) gets an isolated bucket via `rateLimit(scope, ...)`. The
 * `RateLimitStore` interface lets the in-memory store be swapped for a
 * distributed store (e.g. Upstash Redis REST) without touching callers.
 */
import { type NextRequest, NextResponse } from 'next/server'

interface RateLimitEntry {
  count: number
  resetTime: number
}

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  resetTime: number
}

export interface RateLimitStore {
  increment(key: string, maxRequests: number, windowMs: number): Promise<RateLimitResult>
}

const MAX_STORE_ENTRIES = 10_000
const memoryMap = new Map<string, RateLimitEntry>()

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first
  }
  return req.headers.get('x-real-ip') || 'unknown'
}

function incrementMemory(key: string, maxRequests: number, windowMs: number): RateLimitResult {
  const now = Date.now()
  if (memoryMap.size > MAX_STORE_ENTRIES) {
    for (const [k, entry] of memoryMap.entries()) {
      if (entry.resetTime <= now) memoryMap.delete(k)
    }
  }

  const current = memoryMap.get(key)
  if (!current || current.resetTime <= now) {
    const resetTime = now + windowMs
    memoryMap.set(key, { count: 1, resetTime })
    return { allowed: true, remaining: Math.max(0, maxRequests - 1), resetTime }
  }

  if (current.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetTime: current.resetTime }
  }

  current.count += 1
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - current.count),
    resetTime: current.resetTime,
  }
}

/**
 * Distributed Upstash Redis REST store for multi-instance serverless deployments.
 * Falls back cleanly to bounded in-memory storage when env vars are unset.
 */
class UpstashRestStore implements RateLimitStore {
  constructor(
    private readonly url: string,
    private readonly token: string
  ) {}

  async increment(key: string, maxRequests: number, windowMs: number): Promise<RateLimitResult> {
    const windowSec = Math.max(1, Math.ceil(windowMs / 1000))
    try {
      const res = await fetch(`${this.url}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([
          ['INCR', `rl:${key}`],
          ['PEXPIRE', `rl:${key}`, windowMs, 'NX'],
          ['PTTL', `rl:${key}`],
        ]),
      })

      if (!res.ok) {
        return incrementMemory(key, maxRequests, windowMs)
      }

      const payload = (await res.json()) as Array<{ result?: number }>
      const count = Number(payload[0]?.result ?? 1)
      const ttlMs = Number(payload[2]?.result ?? windowSec * 1000)
      const resetTime = Date.now() + (ttlMs > 0 ? ttlMs : windowMs)

      return {
        allowed: count <= maxRequests,
        remaining: Math.max(0, maxRequests - count),
        resetTime,
      }
    } catch {
      return incrementMemory(key, maxRequests, windowMs)
    }
  }
}

function buildRateLimitResponse(maxRequests: number, resetTime: number): NextResponse {
  const retryAfterSec = Math.max(1, Math.ceil((resetTime - Date.now()) / 1000))
  return NextResponse.json(
    { error: 'Terlalu banyak permintaan. Coba lagi nanti.', retryAfter: retryAfterSec },
    {
      status: 429,
      headers: {
        'Retry-After': String(retryAfterSec),
        'X-RateLimit-Limit': String(maxRequests),
        'X-RateLimit-Remaining': '0',
        'X-RateLimit-Reset': new Date(resetTime).toISOString(),
      },
    }
  )
}

/** Synchronous scoped rate limiter backed by bounded in-memory storage. */
export function rateLimit(scope: string, maxRequests: number, windowMs: number) {
  return (req: NextRequest): NextResponse | null => {
    const key = `${scope}:${getClientIp(req)}`
    const result = incrementMemory(key, maxRequests, windowMs)
    return result.allowed ? null : buildRateLimitResponse(maxRequests, result.resetTime)
  }
}

/** Distributed async rate limiter using Upstash Redis REST when configured, else memory. */
export async function checkDistributedRateLimit(
  req: NextRequest,
  scope: string,
  maxRequests: number,
  windowMs: number,
  store?: RateLimitStore
): Promise<NextResponse | null> {
  const key = `${scope}:${getClientIp(req)}`
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN

  const activeStore: RateLimitStore | null =
    store || (upstashUrl && upstashToken ? new UpstashRestStore(upstashUrl, upstashToken) : null)

  const result = activeStore
    ? await activeStore.increment(key, maxRequests, windowMs)
    : incrementMemory(key, maxRequests, windowMs)

  return result.allowed ? null : buildRateLimitResponse(maxRequests, result.resetTime)
}

export const rateLimits = {
  login: rateLimit('login', 5, 15 * 60 * 1000),
  refresh: rateLimit('refresh', 20, 15 * 60 * 1000),
  pendaftaran: rateLimit('pendaftaran', 10, 15 * 60 * 1000),
  admin: rateLimit('admin', 60, 5 * 60 * 1000),
}
