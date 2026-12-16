import { type NextRequest, NextResponse } from 'next/server'

/**
 * Routes rendered dynamically per request (marked `ƒ` in `next build`),
 * where Next.js attaches the per-request `x-nonce` header to inline scripts.
 * All other paths (prerendered public pages and unknown 404s served via
 * static `_not-found`) use `'unsafe-inline'` so cached HTML never fails
 * hydration against a rotated nonce.
 */
function isStrictDynamicPath(pathname: string): boolean {
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return true
  if (pathname === '/api' || pathname.startsWith('/api/')) return true
  if (/^\/berita\/[^/]+$/.test(pathname)) return true
  return false
}

function getSupabaseOrigin(): string {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  if (raw) {
    try {
      return new URL(raw).origin
    } catch {
      // Fallback to wildcard subdomain when env URL is absent or invalid
    }
  }
  return 'https://*.supabase.co'
}

function buildCspHeader(nonce: string, pathname: string): string {
  const isDev = process.env.NODE_ENV === 'development'
  const useStrictNonce = isStrictDynamicPath(pathname)
  const supabaseOrigin = getSupabaseOrigin()

  const scriptSrc = useStrictNonce
    ? isDev
      ? `'self' 'nonce-${nonce}' 'strict-dynamic' 'unsafe-eval'`
      : `'self' 'nonce-${nonce}' 'strict-dynamic'`
    : isDev
      ? `'self' 'unsafe-inline' 'unsafe-eval'`
      : `'self' 'unsafe-inline'`

  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: ${supabaseOrigin} https://*.tile.openstreetmap.org https://*.basemaps.cartocdn.com https://unpkg.com`,
    `media-src 'self' blob: ${supabaseOrigin}`,
    "font-src 'self' https://fonts.gstatic.com",
    `connect-src 'self' ${supabaseOrigin}`,
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ')
}

/**
 * Next.js 16 Edge Proxy providing:
 * 1. CSP header: strict per-request nonce on dynamic routes (`/admin/*`,
 *    `/api/*`, `/berita/[id]`), static-safe policy on prerendered pages & 404s.
 * 2. Session-cookie guard redirecting unauthenticated `/admin` requests to `/admin/masuk`.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const nonce = btoa(crypto.randomUUID())
  const csp = buildCspHeader(nonce, pathname)

  if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/masuk')) {
    const hasSession =
      Boolean(request.cookies.get('access_token')?.value) ||
      Boolean(request.cookies.get('refresh_token')?.value)

    if (!hasSession) {
      const loginUrl = new URL('/admin/masuk', request.url)
      const redirectRes = NextResponse.redirect(loginUrl)
      redirectRes.headers.set('Content-Security-Policy', csp)
      redirectRes.headers.set('Cross-Origin-Opener-Policy', 'same-origin-allow-popups')
      return redirectRes
    }
  }

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-nonce', nonce)
  requestHeaders.set('Content-Security-Policy', csp)

  const response = NextResponse.next({ request: { headers: requestHeaders } })
  response.headers.set('Content-Security-Policy', csp)
  response.headers.set('Cross-Origin-Opener-Policy', 'same-origin-allow-popups')
  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
