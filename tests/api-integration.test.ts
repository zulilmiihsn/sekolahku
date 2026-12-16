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
  { path: 'pendaftaran', methods: ['PATCH', 'DELETE'] },
  { path: 'pengaturan/deskripsi', methods: ['POST', 'PUT'] },
  { path: 'pengaturan/identitas', methods: ['POST'] },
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
  it('rejects every exported mutation handler with 401 (exact 32 handlers)', async () => {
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

    expect(statuses.length).toBe(32)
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
      const identitas = await import('../app/api/pengaturan/identitas/route')
      const namaSitus = await import('../app/api/pengaturan/nama-situs/route')
      const faq = await import('../app/api/faq/route')
      const fasilitas = await import('../app/api/fasilitas/route')
      const berita = await import('../app/api/berita/route')

      const cases: Array<[string, Response]> = [
        ['profil-sekolah', await profil.GET()],
        ['pengaturan/kontak', await kontak.GET()],
        ['pengaturan/identitas', await identitas.GET()],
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

  it('rejects malformed PPDB status lookup requests with 400 before DB access', async () => {
    const cek = await import('../app/api/pendaftaran/cek/route')
    const req = new NextRequest('http://localhost:3000/api/pendaftaran/cek', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '198.51.100.5' },
      body: JSON.stringify({ kode: 'INVALID', email: 'bukan-email' }),
    })
    const res = await cek.POST(req)
    expect(res.status).toBe(400)
  })

  it('formats/parses PPDB registration codes and neutralizes CSV formula injection', async () => {
    const { formatRegistrationCode, parseRegistrationCode, sanitizeCsvCell } = await import(
      '../app/utils/pendaftaranHelpers'
    )
    const code = formatRegistrationCode(42, '2026-07-10T00:00:00.000Z')
    expect(code).toBe('PPDB-2026-0042')
    expect(parseRegistrationCode(code)).toBe(42)
    expect(parseRegistrationCode('ppdb-2026-0007')).toBe(7)
    expect(parseRegistrationCode('BAD-CODE')).toBeNull()

    expect(sanitizeCsvCell('=SUM(A1:A5)')).toBe(`"'=SUM(A1:A5)"`)
    expect(sanitizeCsvCell('+cmd|"/C calc"!A0')).toBe(`"'+cmd|""/C calc""!A0"`)
    expect(sanitizeCsvCell('-1+1')).toBe(`"'-1+1"`)
    expect(sanitizeCsvCell('@evil')).toBe(`"'@evil"`)
    expect(sanitizeCsvCell('Budi Santoso')).toBe('"Budi Santoso"')
  })

  it('generates valid robots.txt rules and sitemap entries resilient to DB outage', async () => {
    const { default: robots } = await import('../app/robots')
    const { default: sitemap } = await import('../app/sitemap')

    const robotsConfig = robots()
    const rules = Array.isArray(robotsConfig.rules) ? robotsConfig.rules : [robotsConfig.rules]
    expect(rules[0]?.disallow).toEqual(expect.arrayContaining(['/admin', '/api']))
    expect(String(robotsConfig.sitemap)).toContain('/sitemap.xml')

    await withFailingSupabase(async () => {
      const entries = await sitemap()
      expect(entries.length).toBeGreaterThanOrEqual(12)
      expect(entries.some((e) => e.url.endsWith('/pendaftaran'))).toBe(true)
      expect(entries.some((e) => e.url.endsWith('/berita'))).toBe(true)
      expect(entries.some((e) => e.url.endsWith('/privasi'))).toBe(true)
    })
  })

  it('builds cycle-safe auto-layout org trees and syncs from live Guru records', async () => {
    const { buildStrukturFromGuru, buildStrukturTree, getDescendantIds } = await import(
      '../app/utils/strukturHelpers'
    )

    const tree = buildStrukturTree(
      [
        { id: 'root', jabatan: 'Kepala Sekolah', nama: 'Dr. Ahmad', parentId: null },
        { id: 'w1', jabatan: 'Waka Kurikulum', nama: 'Budi Santoso', parentId: 'root' },
        { id: 'w2', jabatan: 'Waka Kesiswaan', nama: 'Nadia Kusuma', parentId: 'root' },
        { id: 'k1', jabatan: 'Dewan Guru', nama: 'Tim Guru', parentId: 'w1' },
        // Deliberate cycle & orphan should never loop or crash
        { id: 'cycA', jabatan: 'Loop A', nama: 'A', parentId: 'cycB' },
        { id: 'cycB', jabatan: 'Loop B', nama: 'B', parentId: 'cycA' },
      ],
      [
        {
          id: 1,
          nama: 'budi santoso',
          jabatan: 'Waka Kurikulum',
          foto: 'https://cdn.test/budi.jpg',
        },
      ]
    )

    const rootNode = tree.find((n) => n.id === 'root')
    expect(rootNode).toBeDefined()
    expect(rootNode?.children.map((c) => c.id)).toEqual(['w1', 'w2'])
    expect(rootNode?.children[0]?.foto).toBe('https://cdn.test/budi.jpg')
    expect(rootNode?.children[0]?.children[0]?.id).toBe('k1')
    expect(rootNode?.children[0]?.children[0]?.depth).toBe(2)
    // Cyclic nodes promoted cleanly without infinite recursion
    expect(tree.some((n) => n.id === 'cycA')).toBe(true)

    const descendants = getDescendantIds(
      [
        { id: 'root', jabatan: 'Kepsek', nama: 'A', parentId: null },
        { id: 'w1', jabatan: 'Waka', nama: 'B', parentId: 'root' },
        { id: 'k1', jabatan: 'Koord', nama: 'C', parentId: 'w1' },
      ],
      'root'
    )
    expect(descendants.has('w1')).toBe(true)
    expect(descendants.has('k1')).toBe(true)

    const synced = buildStrukturFromGuru([
      { id: 1, nama: 'Ibu Kepsek', jabatan: 'Kepala Sekolah', kategori: 'kepala_sekolah' },
      { id: 2, nama: 'Pak Waka', jabatan: 'Waka Kurikulum', kategori: 'wakil_kepala' },
      { id: 3, nama: 'Bu TU', jabatan: 'Kepala TU', kategori: 'staff' },
      { id: 4, nama: 'Guru 1', jabatan: 'Matematika', kategori: 'guru' },
    ])
    expect(synced.length).toBe(4)
    expect(synced[0]?.parentId).toBeNull()
    expect(synced.some((n) => n.parentId === synced[0]?.id)).toBe(true)
  })

  it('supports drag-and-drop reparenting, sibling reordering, cycle rejection, and safe node removal', async () => {
    const { moveStrukturNode, removeStrukturNode, reorderSiblingStrukturNode } = await import(
      '../app/utils/strukturHelpers'
    )

    const base = [
      { id: 'root', jabatan: 'Kepsek', nama: 'A', parentId: null },
      { id: 'w1', jabatan: 'Waka 1', nama: 'B', parentId: 'root' },
      { id: 'w2', jabatan: 'Waka 2', nama: 'C', parentId: 'root' },
      { id: 'w3', jabatan: 'Waka 3', nama: 'D', parentId: 'root' },
      { id: 'k1', jabatan: 'Koord 1', nama: 'E', parentId: 'w1' },
    ]

    // Drop w3 inside w2 -> reparents under w2
    const reparented = moveStrukturNode(base, 'w3', 'w2', 'inside')
    expect(reparented.find((n) => n.id === 'w3')?.parentId).toBe('w2')

    // Reject dropping root onto its own descendant (cycle guard)
    const blocked = moveStrukturNode(base, 'root', 'k1', 'inside')
    expect(blocked).toBe(base)

    // Drop k1 before w1 -> becomes sibling before w1 under root
    const promotedSibling = moveStrukturNode(base, 'k1', 'w1', 'before')
    const rootChildren = promotedSibling.filter((n) => n.parentId === 'root').map((n) => n.id)
    expect(rootChildren).toEqual(['k1', 'w1', 'w2', 'w3'])

    // Drop w2 to root -> becomes top-level node
    const promotedRoot = moveStrukturNode(base, 'w2', null, 'root')
    expect(promotedRoot.find((n) => n.id === 'w2')?.parentId).toBeNull()

    // Reorder siblings left/right without disturbing other branches
    const swapped = reorderSiblingStrukturNode(base, 'w2', -1)
    expect(swapped.filter((n) => n.parentId === 'root').map((n) => n.id)).toEqual([
      'w2',
      'w1',
      'w3',
    ])

    // Removing w1 lifts k1 up to root cleanly
    const afterRemove = removeStrukturNode(base, 'w1')
    expect(afterRemove.some((n) => n.id === 'w1')).toBe(false)
    expect(afterRemove.find((n) => n.id === 'k1')?.parentId).toBe('root')
  })

  it('validates real image and video magic bytes and rejects spoofed upload files', async () => {
    const { detectImageSignature, detectMediaSignature, isVideoMediaUrl, normalizeUploadBucket } =
      await import('../app/utils/uploadValidation')

    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0])
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0])
    const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50])
    const gif = new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0, 0, 0, 0, 0, 0])
    const mp4 = new Uint8Array([0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70, 0x6d, 0x70, 0x34, 0x32])
    const webm = new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 0, 0, 0, 0, 0, 0, 0, 0])
    const spoofedSvg = new TextEncoder().encode('<svg onload="alert(1)"></svg>')

    expect(detectImageSignature(jpeg)).toEqual({ mime: 'image/jpeg', ext: 'jpg' })
    expect(detectImageSignature(png)).toEqual({ mime: 'image/png', ext: 'png' })
    expect(detectImageSignature(webp)).toEqual({ mime: 'image/webp', ext: 'webp' })
    expect(detectImageSignature(gif)).toEqual({ mime: 'image/gif', ext: 'gif' })
    expect(detectImageSignature(spoofedSvg)).toBeNull()
    expect(detectMediaSignature(mp4, false)).toBeNull()
    expect(detectMediaSignature(mp4, true)).toEqual({
      kind: 'video',
      mime: 'video/mp4',
      ext: 'mp4',
    })
    expect(detectMediaSignature(webm, true)).toEqual({
      kind: 'video',
      mime: 'video/webm',
      ext: 'webm',
    })
    expect(isVideoMediaUrl('https://cdn.test/campus.mp4?t=1')).toBe(true)
    expect(isVideoMediaUrl('/images/hero-kampus.jpg')).toBe(false)

    expect(normalizeUploadBucket('guru')).toBe('guru')
    expect(normalizeUploadBucket('../etc/passwd')).toBe('galeri')

    const { POST: uploadPost } = await import('../app/api/upload/route')
    const unauthReq = new NextRequest('http://localhost:3000/api/upload', { method: 'POST' })
    const unauthRes = await uploadPost(unauthReq)
    expect(unauthRes.status).toBe(401)
  })

  it('protects admin Pesan inbox, handles honeypot submissions, and returns global search results', async () => {
    const { GET: pesanGet, POST: pesanPost } = await import('../app/api/pesan/route')
    const { GET: cariGet } = await import('../app/api/cari/route')

    // Admin inbox GET requires auth
    const unauthInbox = await pesanGet(new NextRequest('http://localhost:3000/api/pesan'))
    expect(unauthInbox.status).toBe(401)

    // Validation rejects short payloads
    const badPost = await pesanPost(
      new NextRequest('http://localhost:3000/api/pesan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nama: 'A', kontak: 'x', subjek: 'hi', isi: 'pendek' }),
      })
    )
    expect(badPost.status).toBe(400)

    // Honeypot silently returns 201 without touching DB
    const botPost = await pesanPost(
      new NextRequest('http://localhost:3000/api/pesan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama: 'Bot Spam',
          kontak: 'bot@spam.test',
          kategori: 'umum',
          subjek: 'Promo spam',
          isi: 'Ini pesan otomatis dari bot yang mengisi field jebakan.',
          _hp: 'http://spam.example',
        }),
      })
    )
    expect(botPost.status).toBe(201)

    // Global search returns static + default identity matches even when DB is offline
    await withFailingSupabase(async () => {
      const res = await cariGet(new NextRequest('http://localhost:3000/api/cari?q=ppdb'))
      expect(res.status).toBe(200)
      const json = (await res.json()) as { results: Array<{ href: string; title: string }> }
      expect(json.results.some((r) => r.href === '/pendaftaran')).toBe(true)
      expect(json.results.some((r) => r.href.startsWith('/dokumen'))).toBe(true)
    })
  })

  it('auto-refreshes expired admin access tokens once on 401 inside adminFetch', async () => {
    const { adminFetch } = await import('../app/admin/utils/adminApi')
    const originalFetch = globalThis.fetch
    let calls = 0
    let refreshCalled = 0

    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input.toString()
      if (url === '/api/refresh') {
        refreshCalled += 1
        return new Response(JSON.stringify({ success: true }), { status: 200 })
      }
      calls += 1
      if (calls === 1) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
      }
      return new Response(JSON.stringify({ ok: true }), { status: 200 })
    }) as typeof fetch

    try {
      const data = await adminFetch<{ ok: boolean }>('/api/pesan')
      expect(data).toEqual({ ok: true })
      expect(refreshCalled).toBe(1)
      expect(calls).toBe(2)
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('sanitizes custom hex theme colors and derives harmonious accent and dark tones', async () => {
    const { DEFAULT_THEME, deriveThemePalette, resolveThemeCssVars, sanitizeHexColor } =
      await import('../app/utils/themeHelpers')

    expect(sanitizeHexColor('#156142', DEFAULT_THEME.primary)).toBe('#156142')
    expect(sanitizeHexColor('red; background:url(x)', DEFAULT_THEME.primary)).toBe(
      DEFAULT_THEME.primary
    )

    const derived = deriveThemePalette('#156142')
    expect(derived.primary).toBe('#156142')
    expect(derived.accent).toMatch(/^#[0-9a-f]{6}$/)
    expect(derived.dark).toMatch(/^#[0-9a-f]{6}$/)

    const vars = resolveThemeCssVars({
      temaPrimary: '#8b1e3f',
      temaAccent: 'invalid',
      temaDark: '#330b17',
    })
    expect(vars['--color-primary']).toBe('#8b1e3f')
    expect(vars['--color-accent']).toBe(DEFAULT_THEME.accent)
    expect(vars['--color-brand-dark']).toBe('#330b17')
  })

  it('rejects protocol-relative URLs, spoofed Supabase hosts, malformed IDs, and HEIC ftyp video headers', async () => {
    const {
      formatDateID,
      isSafeExternalUrl,
      isSafeUrl,
      isSupabaseImageHost,
      parsePositiveIntId,
      shouldUnoptimizeImage,
    } = await import('../app/utils/urlHelpers')
    const { detectVideoSignature } = await import('../app/utils/uploadValidation')

    expect(isSafeUrl('//evil.com/payload.js')).toBe(false)
    expect(isSafeUrl('javascript:alert(1)')).toBe(false)
    expect(isSafeUrl('/images/hero.jpg')).toBe(true)
    expect(isSafeUrl('https://cdn.example.com/a.png')).toBe(true)
    expect(isSafeExternalUrl('/local')).toBe(false)
    expect(isSafeExternalUrl('https://instagram.com/sekolah')).toBe(true)

    expect(isSupabaseImageHost('https://evil.com/.supabase.co/a.png')).toBe(false)
    expect(isSupabaseImageHost('https://abc123.supabase.co/storage/v1/object/public/a.png')).toBe(
      true
    )
    expect(shouldUnoptimizeImage('https://evil.com/.supabase.co/a.png')).toBe(true)
    expect(shouldUnoptimizeImage('/images/logo.png')).toBe(false)

    expect(parsePositiveIntId('12abc')).toBeNull()
    expect(parsePositiveIntId('0')).toBeNull()
    expect(parsePositiveIntId('-5')).toBeNull()
    expect(parsePositiveIntId('42')).toBe(42)

    expect(formatDateID('2026-03-15')).toBe('15 Maret 2026')
    expect(formatDateID('not-a-date')).toBe('-')

    // HEIC shares `ftyp` at bytes 4..7 but must not pass as video/mp4
    const heic = new Uint8Array([
      0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70, 0x68, 0x65, 0x69, 0x63, 0, 0, 0, 0,
    ])
    const mp4 = new Uint8Array([
      0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70, 0x6d, 0x70, 0x34, 0x32, 0, 0, 0, 0,
    ])
    expect(detectVideoSignature(heic)).toBeNull()
    expect(detectVideoSignature(mp4)).toEqual({ mime: 'video/mp4', ext: 'mp4' })
  })

  it('indexes and returns FAQ items by q/a fields in /api/cari', async () => {
    const { GET: cariGet } = await import('../app/api/cari/route')
    await withFailingSupabase(async () => {
      const res = await cariGet(new NextRequest('http://localhost:3000/api/cari?q=beasiswa'))
      expect(res.status).toBe(200)
      const json = (await res.json()) as {
        results: Array<{ type: string; title: string; href: string }>
      }
      expect(
        json.results.some((r) => r.type === 'FAQ' && r.title.toLowerCase().includes('beasiswa'))
      ).toBe(true)
    })
  })

  it('enforces same-origin CSRF checks, COOP headers, and search cache invalidation on revalidate', async () => {
    const { guardSameOrigin } = await import('../app/utils/apiHelpers')
    const { proxy } = await import('../proxy')
    const { getCachedSearchCorpus, setCachedSearchCorpus } = await import(
      '../app/utils/searchCorpusCache'
    )
    const { revalidatePublicPaths } = await import('../app/utils/revalidate')

    const crossOriginReq = new NextRequest('http://localhost:3000/api/berita', {
      method: 'POST',
      headers: { origin: 'https://evil.example', host: 'localhost:3000' },
    })
    expect(guardSameOrigin(crossOriginReq)?.status).toBe(403)

    const crossSiteReq = new NextRequest('http://localhost:3000/api/logout', {
      method: 'POST',
      headers: { 'sec-fetch-site': 'cross-site' },
    })
    expect(guardSameOrigin(crossSiteReq)?.status).toBe(403)

    const sameOriginReq = new NextRequest('http://localhost:3000/api/berita', {
      method: 'POST',
      headers: {
        origin: 'http://localhost:3000',
        host: 'localhost:3000',
        'sec-fetch-site': 'same-origin',
      },
    })
    expect(guardSameOrigin(sameOriginReq)).toBeNull()

    const proxyRes = proxy(new NextRequest('http://localhost:3000/'))
    expect(proxyRes.headers.get('Cross-Origin-Opener-Policy')).toBe('same-origin-allow-popups')

    setCachedSearchCorpus([
      { id: 'test-1', type: 'Berita', title: 'Contoh', subtitle: 'Sub', href: '/berita/1' },
    ])
    expect(getCachedSearchCorpus()?.length).toBe(1)
    revalidatePublicPaths(['/berita'])
    expect(getCachedSearchCorpus()).toBeNull()
  })

  it('normalizes both structured and legacy Tentang Nilai entries cleanly', async () => {
    const { normalizeTentangNilai } = await import('../app/utils/defaults')
    const normalized = normalizeTentangNilai([
      { judul: 'Integritas', deskripsi: 'Jujur dan amanah' },
      'Disiplin — Tepat waktu setiap hari',
      'Kreativitas',
      '   ',
    ])
    expect(normalized).toEqual([
      { judul: 'Integritas', deskripsi: 'Jujur dan amanah' },
      { judul: 'Disiplin', deskripsi: 'Tepat waktu setiap hari' },
      { judul: 'Kreativitas', deskripsi: '' },
    ])
  })
})
