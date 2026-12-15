import { beforeAll, describe, expect, it } from 'bun:test'
import { NextRequest } from 'next/server'

beforeAll(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co'
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key-placeholder'
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-role-key-placeholder'
  process.env.JWT_SECRET = 'test-jwt-secret-must-be-at-least-32-characters-long'
})

type Handler = (
  req: NextRequest,
  ctx?: { params: Promise<Record<string, string>> }
) => Promise<Response>

interface RouteCase {
  path: string
  methods: string[]
  id?: string
}

/**
 * Every mutating API route in the app. Public GETs are intentionally
 * excluded: they read from Supabase, which needs a staging project.
 * Mutation handlers must reject anonymous callers before touching the
 * database, so these assertions are deterministic without a network.
 */
const MUTATION_ROUTES: RouteCase[] = [
  { path: 'berita', methods: ['POST', 'PUT', 'DELETE'] },
  { path: 'berita/[id]', methods: ['PUT', 'DELETE'], id: '1' },
  { path: 'ekstrakurikuler', methods: ['POST', 'PUT', 'DELETE'] },
  { path: 'fasilitas', methods: ['POST', 'PUT', 'DELETE'] },
  { path: 'galeri', methods: ['POST', 'PUT', 'DELETE'] },
  { path: 'guru', methods: ['POST', 'PUT', 'DELETE'] },
  { path: 'prestasi', methods: ['POST', 'PUT', 'DELETE'] },
  { path: 'program', methods: ['POST', 'PUT', 'DELETE'] },
  { path: 'faq', methods: ['POST', 'PUT', 'DELETE'] },
  { path: 'pengaturan/deskripsi', methods: ['POST', 'PUT'] },
  { path: 'pengaturan/jumlah-guru', methods: ['POST', 'PUT'] },
  { path: 'pengaturan/jumlah-siswa', methods: ['POST', 'PUT'] },
  { path: 'pengaturan/jumlah-staff', methods: ['POST', 'PUT'] },
  { path: 'pengaturan/kategori-guru', methods: ['POST', 'PUT', 'DELETE'] },
  { path: 'pengaturan/kontak', methods: ['POST', 'PUT'] },
  { path: 'pengaturan/nama-situs', methods: ['POST', 'PUT'] },
  { path: 'profil-sekolah', methods: ['POST', 'PUT'] },
]

function makeReq(method: string, path: string, id?: string, cookie?: string): NextRequest {
  const suffix = id ? `/${id}` : ''
  const headers: Record<string, string> = {
    'content-type': 'application/json',
    'x-forwarded-for': '198.51.100.3',
  }
  if (cookie) headers.cookie = cookie
  return new NextRequest(`http://localhost:3000/api/${path}${suffix}`, {
    method,
    headers,
    body: method === 'GET' || method === 'DELETE' ? undefined : JSON.stringify({}),
  })
}

describe('API integration: anonymous mutation guard', () => {
  it('rejects every exported mutation handler with 401', async () => {
    const statuses: string[] = []

    for (const route of MUTATION_ROUTES) {
      const mod: Record<string, unknown> = await import(`../app/api/${route.path}/route`)
      for (const method of route.methods) {
        const handler = mod[method]
        if (typeof handler !== 'function') continue
        const fn = handler as unknown as Handler
        const ctx = route.id ? { params: Promise.resolve({ id: route.id }) } : undefined
        const res = await fn(makeReq(method, route.path, route.id), ctx)
        statuses.push(`${method} /api/${route.path} -> ${res.status}`)
        expect(res.status, `${method} /api/${route.path}`).toBe(401)
      }
    }

    // Guard against silently dropping routes from the matrix above:
    // 29 mutation handlers exist today; fail if coverage slips below 25.
    expect(statuses.length).toBeGreaterThanOrEqual(25)
  })

  it('rejects mutations bearing a forged access-token cookie', async () => {
    const fasilitas = await import('../app/api/fasilitas/route')
    const res = await fasilitas.POST(
      makeReq('POST', 'fasilitas', undefined, 'access_token=forged.token.value')
    )
    expect(res.status).toBe(401)
  })

  it('allows public code paths to reach validation (400) before any DB write', async () => {
    const pendaftaran = await import('../app/api/pendaftaran/route')
    const req = new NextRequest('http://localhost:3000/api/pendaftaran', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '198.51.100.4' },
      body: JSON.stringify({ namaLengkap: 'A', email: 'bukan-email', noHp: '123' }),
    })
    const res = await pendaftaran.POST(req)
    expect(res.status).toBe(400)
  })
})
