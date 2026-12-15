import { beforeAll, describe, expect, it } from 'bun:test'
import { NextRequest } from 'next/server'

beforeAll(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co'
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key-placeholder'
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-role-key-placeholder'
  process.env.JWT_SECRET = 'test-jwt-secret-must-be-at-least-32-characters-long'
})

describe('Nonce-based CSP proxy', () => {
  it('emits unique per-request nonces and strict CSP headers on dynamic routes', async () => {
    const { proxy } = await import('../proxy')

    const res1 = proxy(new NextRequest('http://localhost:3000/berita/123'))
    const res2 = proxy(new NextRequest('http://localhost:3000/berita/456'))

    const csp1 = res1.headers.get('Content-Security-Policy') || ''
    const csp2 = res2.headers.get('Content-Security-Policy') || ''

    expect(csp1).toContain("default-src 'self'")
    expect(csp1).toContain("'strict-dynamic'")
    expect(csp1).toContain("'nonce-")
    expect(csp1).not.toEqual(csp2)
  })

  it('uses unsafe-inline scripts (no nonce) on build-time static public pages and 404 paths', async () => {
    const { proxy } = await import('../proxy')

    for (const path of ['/', '/prestasi', '/halaman-tidak-ditemukan-404']) {
      const res = proxy(new NextRequest(`http://localhost:3000${path}`))
      const csp = res.headers.get('Content-Security-Policy') || ''
      expect(csp, path).toContain("script-src 'self' 'unsafe-inline'")
      expect(csp, path).not.toContain("'nonce-")
      expect(csp, path).not.toContain("'strict-dynamic'")
    }
  })

  it('enforces strict per-request nonce on /admin/masuk login page', async () => {
    const { proxy } = await import('../proxy')

    const res = proxy(new NextRequest('http://localhost:3000/admin/masuk'))
    const csp = res.headers.get('Content-Security-Policy') || ''
    expect(res.status).toBe(200)
    expect(csp).toContain("'nonce-")
    expect(csp).toContain("'strict-dynamic'")
    expect(csp).not.toContain("script-src 'self' 'unsafe-inline'")
  })

  it('redirects unauthenticated /admin requests while preserving CSP header', async () => {
    const { proxy } = await import('../proxy')

    const res = proxy(new NextRequest('http://localhost:3000/admin'))
    expect(res.status).toBe(307)
    expect(res.headers.get('location')).toContain('/admin/masuk')
    expect(res.headers.get('Content-Security-Policy')).toContain("'nonce-")
  })

  it('allows /admin when session cookie is present', async () => {
    const { proxy } = await import('../proxy')

    const req = new NextRequest('http://localhost:3000/admin', {
      headers: { cookie: 'access_token=dummy-token' },
    })
    const res = proxy(req)
    expect(res.status).toBe(200)
  })
})

describe('Distributed rate limiter store adapter', () => {
  it('delegates to pluggable store and returns 429 headers when denied', async () => {
    const { checkDistributedRateLimit } = await import('../app/utils/rateLimit')
    let calls = 0
    const mockStore = {
      async increment() {
        calls++
        return {
          allowed: calls <= 1,
          remaining: Math.max(0, 1 - calls),
          resetTime: Date.now() + 30_000,
        }
      },
    }

    const req = new NextRequest('http://localhost:3000/api/masuk')
    expect(await checkDistributedRateLimit(req, 'dist-test', 1, 30_000, mockStore)).toBeNull()
    const denied = await checkDistributedRateLimit(req, 'dist-test', 1, 30_000, mockStore)
    expect(denied?.status).toBe(429)
    expect(denied?.headers.get('X-RateLimit-Remaining')).toBe('0')
  })
})

describe('API route auth & validation guards', () => {
  it('blocks anonymous mutations across CRUD and setting routes with 401', async () => {
    const fasilitas = await import('../app/api/fasilitas/route')
    const guru = await import('../app/api/guru/route')
    const prestasi = await import('../app/api/prestasi/route')
    const program = await import('../app/api/program/route')
    const kontak = await import('../app/api/pengaturan/kontak/route')
    const faq = await import('../app/api/faq/route')
    const profil = await import('../app/api/profil-sekolah/route')
    const namaSitus = await import('../app/api/pengaturan/nama-situs/route')
    const pendaftaran = await import('../app/api/pendaftaran/route')

    const makeReq = (method: string, url = 'http://localhost:3000/api/test') =>
      new NextRequest(url, {
        method,
        headers: { 'content-type': 'application/json', 'x-forwarded-for': '198.51.100.1' },
        body: method === 'GET' || method === 'DELETE' ? undefined : JSON.stringify({}),
      })

    expect((await fasilitas.POST(makeReq('POST'))).status).toBe(401)
    expect((await fasilitas.PUT(makeReq('PUT'))).status).toBe(401)
    expect(
      (await fasilitas.DELETE(makeReq('DELETE', 'http://localhost:3000/api/fasilitas?id=1'))).status
    ).toBe(401)
    expect((await guru.POST(makeReq('POST'))).status).toBe(401)
    expect((await prestasi.POST(makeReq('POST'))).status).toBe(401)
    expect((await program.POST(makeReq('POST'))).status).toBe(401)
    expect((await kontak.POST(makeReq('POST'))).status).toBe(401)
    expect((await faq.POST(makeReq('POST'))).status).toBe(401)
    expect((await profil.POST(makeReq('POST'))).status).toBe(401)
    expect((await namaSitus.PUT(makeReq('PUT'))).status).toBe(401)
    expect((await pendaftaran.GET(makeReq('GET'))).status).toBe(401)
  })

  it('rejects invalid pendaftaran payload with 400 and invalid berita id with 400', async () => {
    const pendaftaran = await import('../app/api/pendaftaran/route')
    const beritaDetail = await import('../app/api/berita/[id]/route')

    const badRegReq = new NextRequest('http://localhost:3000/api/pendaftaran', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '198.51.100.2' },
      body: JSON.stringify({ namaLengkap: 'A', email: 'not-an-email' }),
    })
    expect((await pendaftaran.POST(badRegReq)).status).toBe(400)

    const badIdReq = new NextRequest('http://localhost:3000/api/berita/abc')
    expect(
      (await beritaDetail.GET(badIdReq, { params: Promise.resolve({ id: 'abc' }) })).status
    ).toBe(400)
  })
})

describe('Upload validation and cache utilities', () => {
  it('rejects disallowed MIME types and oversized image uploads', async () => {
    const { uploadAdminImage } = await import('../app/admin/utils/uploadImage')

    const svgFile = new File(['<svg></svg>'], 'xss.svg', { type: 'image/svg+xml' })
    await expect(uploadAdminImage('galeri', svgFile)).rejects.toThrow('Format gambar')

    const bigBuffer = new Uint8Array(5 * 1024 * 1024 + 10)
    const bigFile = new File([bigBuffer], 'huge.jpg', { type: 'image/jpeg' })
    await expect(uploadAdminImage('galeri', bigFile)).rejects.toThrow('maksimal 5 MB')
  })

  it('returns consistent Cache-Control headers for configured content types', async () => {
    const { getCacheHeaders, getCacheTime, CACHE_TIMES } = await import('../app/utils/cache')

    expect(getCacheTime('fasilitas')).toBe(CACHE_TIMES.STATIC)
    expect(getCacheTime('berita')).toBe(CACHE_TIMES.DYNAMIC)
    expect(getCacheTime('kontak')).toBe(CACHE_TIMES.REALTIME)
    expect(getCacheHeaders('berita')['Cache-Control']).toContain('s-maxage=300')
  })
})
