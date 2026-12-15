/**
 * Cache presets keyed by content type. Centralising durations and
 * `Cache-Control` values keeps public pages and API routes consistent
 * instead of scattering ad-hoc TTLs across callers.
 */
export const CACHE_TIMES = {
  STATIC: 3600,
  DYNAMIC: 300,
  REALTIME: 60,
  USER: 0,
} as const

export const CACHE_HEADERS = {
  STATIC: `public, s-maxage=${CACHE_TIMES.STATIC}, stale-while-revalidate=${CACHE_TIMES.STATIC}`,
  DYNAMIC: `public, s-maxage=${CACHE_TIMES.DYNAMIC}, stale-while-revalidate=${CACHE_TIMES.DYNAMIC}`,
  REALTIME: `public, s-maxage=${CACHE_TIMES.REALTIME}, stale-while-revalidate=${CACHE_TIMES.REALTIME}`,
  USER: 'private, no-cache, no-store, must-revalidate',
} as const

export const CONTENT_CACHE_STRATEGY = {
  'site-settings': CACHE_TIMES.STATIC,
  'profil-sekolah': CACHE_TIMES.STATIC,
  profil: CACHE_TIMES.STATIC,
  settings: CACHE_TIMES.DYNAMIC,
  fasilitas: CACHE_TIMES.STATIC,
  prestasi: CACHE_TIMES.STATIC,
  ekstrakurikuler: CACHE_TIMES.DYNAMIC,
  guru: CACHE_TIMES.DYNAMIC,
  program: CACHE_TIMES.DYNAMIC,
  berita: CACHE_TIMES.DYNAMIC,
  galeri: CACHE_TIMES.DYNAMIC,
  kontak: CACHE_TIMES.REALTIME,
  pengaturan: CACHE_TIMES.REALTIME,
} as const

export type CacheContentType = keyof typeof CONTENT_CACHE_STRATEGY

export function getCacheTime(contentType: CacheContentType): number {
  return CONTENT_CACHE_STRATEGY[contentType] ?? CACHE_TIMES.DYNAMIC
}

export function getCacheControlValue(contentType: CacheContentType): string {
  const cacheTime = getCacheTime(contentType)
  if (cacheTime === CACHE_TIMES.STATIC) return CACHE_HEADERS.STATIC
  if (cacheTime === CACHE_TIMES.DYNAMIC) return CACHE_HEADERS.DYNAMIC
  if (cacheTime === CACHE_TIMES.REALTIME) return CACHE_HEADERS.REALTIME
  return CACHE_HEADERS.USER
}

export function getCacheHeaders(contentType: CacheContentType): Record<string, string> {
  return { 'Cache-Control': getCacheControlValue(contentType) }
}
