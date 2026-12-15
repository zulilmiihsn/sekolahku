import { type NextRequest, NextResponse } from 'next/server'

function buildCspHeader(nonce: string): string {
  const isDev = process.env.NODE_ENV === 'development'
  const scriptSrc = isDev
    ? `'self' 'nonce-${nonce}' 'strict-dynamic' 'unsafe-eval'`
    : `'self' 'nonce-${nonce}' 'strict-dynamic'`

  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://*.supabase.co https://*.tile.openstreetmap.org https://unpkg.com",
    "font-src 'self' https://fonts.gstatic.com",
    "connect-src 'self' https://*.supabase.co",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ')
}

/**
 * Next.js 16 Edge Proxy providing:
 * 1. Per-request cryptographic nonce CSP header across all routes.
 * 2. Session-cookie guard redirecting unauthenticated /admin requests to /admin/masuk.
 */
export function proxy(request: NextRequest) {
  const nonce = btoa(crypto.randomUUID())
  const csp = buildCspHeader(nonce)
  const { pathname } = request.nextUrl

  if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/masuk')) {
    const hasSession =
      Boolean(request.cookies.get('access_token')?.value) ||
      Boolean(request.cookies.get('refresh_token')?.value)

    if (!hasSession) {
      const loginUrl = new URL('/admin/masuk', request.url)
      const redirectRes = NextResponse.redirect(loginUrl)
      redirectRes.headers.set('Content-Security-Policy', csp)
      return redirectRes
    }
  }

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-nonce', nonce)
  requestHeaders.set('Content-Security-Policy', csp)

  const response = NextResponse.next({ request: { headers: requestHeaders } })
  response.headers.set('Content-Security-Policy', csp)
  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
