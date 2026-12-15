import { beforeAll, describe, expect, it, spyOn } from 'bun:test'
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
 * Every mutating API route in the app. Mutation handlers must reject
 * anonymous callers before touching the database, so these assertions
 * are deterministic without a network.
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

/** Creates a chainable PostgREST query stub that resolves to a simulated DB error. */
function makeFailingQueryBuilder(message = 'simulated db outage') {
  const errResult = { data: null, error: { message }, count: null }
  const builder: Record<string, unknown> = {
    select: () => builder,
    eq: () => builder,
    in: () => builder,
    order: () => builder,
    limit: () => builder,
    range: () => builder,
    textSearch: () => builder,
    maybeSingle: () => Promise.resolve(errResult),
    single: () => Promise.resolve(errResult),
    // biome-ignore lint/suspicious/noThenProperty: PostgREST builders are thenables
    then: (resolve: (val: typeof errResult) => unknown) => Promise.resolve(errResult).then(resolve),
  }
  return builder
}

/** Stubs anon Supabase `.from(...)` so public GET handlers exercise their real DB-error paths deterministically. */
async function withFailingSupabase<T>(fn: () => Promise<T>): Promise<T> {
  const { supabase } = await import('../app/utils/supabaseClient')
  const spy = spyOn(supabase, 'from').mockImplementation(
    () => makeFailingQueryBuilder() as unknown as ReturnType<typeof supabase.from>
  )
  try {
    return await fn()
  } finally {
    spy.mockRestore()
  }
}

describe('API integration: anonymous mutation guard', () => {
  it('rejects every exported mutation handler with 401 (exact 29 handlers)', async () => {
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

    expect(statuses.length).toBe(29)
  })

  it('rejects mutations bearing a forged access-token cookie', async () => {
    const fasilitas = await import('../app/api/fasilitas/route')
    const res = await fasilitas.POST(
      makeReq('POST', 'fasilitas', undefined, 'access_token=forged.token.value')
    )
    expect(res.status).toBe(401)
  })

  it('degrades real public GET handlers with no-store + X-Degraded: 1 on DB outage (no cache poisoning)', async () => {
    await withFailingSupabase(async () => {
      const profil = await import('../app/api/profil-sekolah/route')
      const kontak = await import('../app/api/pengaturan/kontak/route')
      const namaSitus = await import('../app/api/pengaturan/nama-situs/route')
      const faq = await import('../app/api/faq/route')
      const fasilitas = await import('../app/api/fasilitas/route')
      const berita = await import('../app/api/berita/route')

      const cases: Array<[string, Response]> = [
        ['profil-sekolah', await profil.GET()],
        ['pengaturan/kontak', await kontak.GET()],
        ['pengaturan/nama-situs', await namaSitus.GET()],
        ['faq', await faq.GET()],
        ['fasilitas', await fasilitas.GET(new NextRequest('http://localhost:3000/api/fasilitas'))],
        ['berita', await berita.GET(new NextRequest('http://localhost:3000/api/berita'))],
      ]

      for (const [name, res] of cases) {
        expect(res.status, name).toBe(200)
        expect(res.headers.get('Cache-Control'), `${name} Cache-Control`).toBe('no-store')
        expect(res.headers.get('X-Degraded'), `${name} X-Degraded`).toBe('1')
      }
    })
  })

  it('rejects X-Degraded responses in adminFetch so outages never overwrite live DB data', async () => {
    const { adminFetch } = await import('../app/admin/utils/adminApi')
    const originalFetch = globalThis.fetch
    globalThis.fetch = (async () =>
      new Response(JSON.stringify([{ section: 'tentang', konten: '{}' }]), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store',
          'X-Degraded': '1',
        },
      })) as unknown as typeof fetch

    try {
      await expect(adminFetch('/api/profil-sekolah')).rejects.toThrow(
        'Database sedang tidak terjangkau'
      )
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('normalizes both TEXT string URLs and string[] arrays without slicing characters', async () => {
    const { normalizeMediaUrl } = await import('../app/utils/media')
    expect(normalizeMediaUrl('https://cdn.example.com/piala.jpg')).toBe(
      'https://cdn.example.com/piala.jpg'
    )
    expect(
      normalizeMediaUrl(['https://cdn.example.com/a.jpg', 'https://cdn.example.com/b.jpg'])
    ).toBe('https://cdn.example.com/a.jpg')
    expect(normalizeMediaUrl(null)).toBe('')
    expect(normalizeMediaUrl([])).toBe('')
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
