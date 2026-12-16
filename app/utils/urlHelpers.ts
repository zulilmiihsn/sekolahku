/**
 * Shared URL validation, image host classification, initials, and timezone-safe
 * Indonesian date formatting helpers used across public, admin, and API layers.
 */

const POSITIVE_INT_RE = /^\d+$/

/** Parses a strictly numeric positive integer ID (rejects `"12abc"`). */
export function parsePositiveIntId(raw: string | null | undefined): number | null {
  if (!raw) return null
  const trimmed = raw.trim()
  if (!POSITIVE_INT_RE.test(trimmed)) return null
  const num = Number.parseInt(trimmed, 10)
  return Number.isSafeInteger(num) && num > 0 ? num : null
}

/**
 * Allows relative site paths (`/foo`) or absolute `http(s)://` URLs while
 * strictly rejecting protocol-relative (`//evil.com`) and `javascript:` schemes.
 */
export function isSafeUrl(raw?: string | null): raw is string {
  if (!raw) return false
  const t = raw.trim()
  if (t.startsWith('/') && !t.startsWith('//')) return true
  if (t.startsWith('https://') || t.startsWith('http://')) {
    try {
      const parsed = new URL(t)
      return parsed.protocol === 'https:' || parsed.protocol === 'http:'
    } catch {
      return false
    }
  }
  return false
}

export function isSafeExternalUrl(raw?: string | null): raw is string {
  if (!isSafeUrl(raw)) return false
  const t = raw.trim()
  return t.startsWith('https://') || t.startsWith('http://')
}

export function sanitizeHref(raw?: string | null, fallback = ''): string {
  return isSafeUrl(raw) ? raw.trim() : fallback
}

/** Checks via `URL.hostname` whether an image URL belongs to Supabase Storage. */
export function isSupabaseImageHost(url: string): boolean {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' && parsed.hostname.endsWith('.supabase.co')
  } catch {
    return false
  }
}

/** Returns true when `<Image>` should bypass Next.js remote-pattern optimizer. */
export function shouldUnoptimizeImage(url: string): boolean {
  const t = url.trim()
  if (t.startsWith('/') && !t.startsWith('//')) return false
  return !isSupabaseImageHost(t)
}

/** Extracts up to 2 uppercase initials while skipping academic titles (`Dr.`, `H.`). */
export function getInitials(name: string, fallback = 'SM'): string {
  const initials = name
    .trim()
    .split(/\s+/)
    .filter((w) => w && !w.endsWith('.'))
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('')
  return initials || fallback
}

/**
 * Timezone-pinned Indonesian date formatter (`Asia/Jakarta`) so SSR and browser
 * hydration never diverge across UTC midnight.
 */
export function formatDateID(
  input: string | Date,
  options: Intl.DateTimeFormatOptions = {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }
): string {
  if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input.trim())) {
    const [y, m, d] = input.trim().split('-').map(Number)
    const utcMidday = new Date(Date.UTC(y, m - 1, d, 5, 0, 0))
    return utcMidday.toLocaleDateString('id-ID', { ...options, timeZone: 'Asia/Jakarta' })
  }
  const date = input instanceof Date ? input : new Date(input)
  if (Number.isNaN(date.getTime())) return '-'
  return date.toLocaleDateString('id-ID', { ...options, timeZone: 'Asia/Jakarta' })
}
