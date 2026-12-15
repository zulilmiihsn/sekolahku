import { NextResponse } from 'next/server'
import { logError } from '../../utils/logger'

const CLEAR_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  path: '/',
  maxAge: 0,
}

export async function POST() {
  try {
    const response = NextResponse.json({ success: true })
    response.cookies.set('access_token', '', CLEAR_COOKIE_OPTIONS)
    response.cookies.set('refresh_token', '', CLEAR_COOKIE_OPTIONS)
    response.cookies.set('admin_session', '', CLEAR_COOKIE_OPTIONS)
    return response
  } catch (error) {
    logError('Logout error', error instanceof Error ? error.message : String(error), 'AUTH')
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}
