import { describe, expect, it, beforeAll } from 'bun:test'
import { NextRequest } from 'next/server'
import { z } from 'zod'

beforeAll(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co'
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key-placeholder'
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-role-key-placeholder'
  process.env.JWT_SECRET = 'test-jwt-secret-must-be-at-least-32-characters-long'
})

describe('JWT token generation and type isolation', () => {
  it('generates and verifies access token only for access type', async () => {
    const { generateAccessToken, verifyToken } = await import('../app/utils/jwt')
    const token = generateAccessToken({ userId: 'u1', username: 'admin', role: 'admin' })

    const valid = verifyToken(token, 'access')
    expect(valid).not.toBeNull()
    expect(valid?.userId).toBe('u1')
    expect(valid?.role).toBe('admin')
    expect(valid?.type).toBe('access')

    // Access token MUST NOT pass as refresh token
    expect(verifyToken(token, 'refresh')).toBeNull()
  })

  it('rejects refresh token when access token is expected', async () => {
    const { generateRefreshToken, verifyToken } = await import('../app/utils/jwt')
    const refresh = generateRefreshToken({ userId: 'u1', username: 'admin', role: 'admin' })

    expect(verifyToken(refresh, 'refresh')?.type).toBe('refresh')
    expect(verifyToken(refresh, 'access')).toBeNull()
  })

  it('extracts bearer token safely', async () => {
    const { extractTokenFromHeader } = await import('../app/utils/jwt')
    expect(extractTokenFromHeader('Bearer abc.def.ghi')).toBe('abc.def.ghi')
    expect(extractTokenFromHeader('Basic xyz')).toBeNull()
    expect(extractTokenFromHeader(undefined)).toBeNull()
  })
})

describe('Scoped rate limiter', () => {
  it('isolates rate limit buckets by scope', async () => {
    const { rateLimit } = await import('../app/utils/rateLimit')
    const loginLimiter = rateLimit('test-login', 2, 60_000)
    const apiLimiter = rateLimit('test-api', 2, 60_000)

    const makeReq = () =>
      new NextRequest('http://localhost:3000/api/masuk', {
        headers: { 'x-forwarded-for': '203.0.113.10' },
      })

    expect(loginLimiter(makeReq())).toBeNull()
    expect(loginLimiter(makeReq())).toBeNull()
    const blocked = loginLimiter(makeReq())
    expect(blocked?.status).toBe(429)

    // Separate scope for same IP must NOT be blocked
    expect(apiLimiter(makeReq())).toBeNull()
  })
})

describe('API helpers: pagination, validation, and admin guard', () => {
  it('clamps pagination bounds safely against abuse', async () => {
    const { parsePagination } = await import('../app/utils/apiHelpers')

    expect(parsePagination(new URLSearchParams('page=-5&limit=999999'), 10, 50)).toEqual({
      page: 1,
      limit: 50,
      offset: 0,
    })

    expect(parsePagination(new URLSearchParams('page=3&limit=20'), 10, 50)).toEqual({
      page: 3,
      limit: 20,
      offset: 40,
    })

    expect(parsePagination(new URLSearchParams('page=abc&limit=xyz'), 12, 50)).toEqual({
      page: 1,
      limit: 12,
      offset: 0,
    })
  })

  it('validates JSON body with Zod and rejects malformed payloads', async () => {
    const { parseValidatedBody } = await import('../app/utils/apiHelpers')
    const schema = z.object({ nama: z.string().min(2) })

    const badJsonReq = new NextRequest('http://localhost:3000/api/test', {
      method: 'POST',
      body: '{invalid-json',
    })
    const badRes = await parseValidatedBody(badJsonReq, schema)
    expect(badRes.response?.status).toBe(400)

    const invalidReq = new NextRequest('http://localhost:3000/api/test', {
      method: 'POST',
      body: JSON.stringify({ nama: 'A' }),
      headers: { 'content-type': 'application/json' },
    })
    const invalidRes = await parseValidatedBody(invalidReq, schema)
    expect(invalidRes.response?.status).toBe(400)

    const validReq = new NextRequest('http://localhost:3000/api/test', {
      method: 'POST',
      body: JSON.stringify({ nama: 'Matematika' }),
      headers: { 'content-type': 'application/json' },
    })
    const validRes = await parseValidatedBody(validReq, schema)
    expect(validRes.response).toBeNull()
    expect(validRes.data).toEqual({ nama: 'Matematika' })
  })

  it('rejects unauthenticated requests on admin guard and middleware', async () => {
    const { guardAdmin } = await import('../app/utils/auth')
    const { middleware } = await import('../middleware')

    const anonApiReq = new NextRequest('http://localhost:3000/api/fasilitas', { method: 'POST' })
    const guarded = await guardAdmin(anonApiReq)
    expect(guarded.user).toBeNull()
    expect(guarded.response?.status).toBe(401)

    const anonAdminPageReq = new NextRequest('http://localhost:3000/admin')
    const mwRes = middleware(anonAdminPageReq)
    expect(mwRes.status).toBe(307)
    expect(mwRes.headers.get('location')).toContain('/admin/masuk')

    const loginPageReq = new NextRequest('http://localhost:3000/admin/masuk')
    expect(middleware(loginPageReq).status).toBe(200)
  })
})
