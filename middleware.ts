import { NextRequest, NextResponse } from 'next/server'

/**
 * Edge middleware guarding /admin routes.
 * Checks for session cookies before rendering; cryptographic verification and
 * database active-user checks run in Server Components and API handlers.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/masuk')) {
    const hasSession =
      Boolean(request.cookies.get('access_token')?.value) ||
      Boolean(request.cookies.get('refresh_token')?.value)

    if (!hasSession) {
      const loginUrl = new URL('/admin/masuk', request.url)
      return NextResponse.redirect(loginUrl)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*'],
}
