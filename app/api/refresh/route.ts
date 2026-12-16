import { type NextRequest, NextResponse } from 'next/server'
import { guardSameOrigin } from '../../utils/apiHelpers'
import { generateTokenPair, verifyToken } from '../../utils/jwt'
import { logError } from '../../utils/logger'
import { checkDistributedRateLimit } from '../../utils/rateLimit'
import { supabaseAdmin } from '../../utils/supabaseAdmin'

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  path: '/',
}

export async function POST(req: NextRequest) {
  const csrfRes = guardSameOrigin(req)
  if (csrfRes) return csrfRes
  const limited = await checkDistributedRateLimit(req, 'refresh', 10, 5 * 60 * 1000)
  if (limited) return limited

  try {
    const refreshToken = req.cookies.get('refresh_token')?.value
    if (!refreshToken) {
      return NextResponse.json({ error: 'Refresh token tidak ditemukan' }, { status: 401 })
    }

    const payload = verifyToken(refreshToken, 'refresh')
    if (!payload) {
      return NextResponse.json({ error: 'Refresh token tidak valid' }, { status: 401 })
    }

    const { data: user, error } = await supabaseAdmin
      .from('User')
      .select('id, username, role, is_active')
      .eq('id', payload.userId)
      .single()

    if (error || !user || !user.is_active) {
      return NextResponse.json({ error: 'Pengguna tidak ditemukan atau nonaktif' }, { status: 401 })
    }

    const tokens = generateTokenPair({
      userId: user.id,
      username: user.username,
      role: user.role,
    })

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
      },
    })

    response.cookies.set('access_token', tokens.accessToken, {
      ...COOKIE_OPTIONS,
      maxAge: 15 * 60,
    })

    response.cookies.set('refresh_token', tokens.refreshToken, {
      ...COOKIE_OPTIONS,
      maxAge: 7 * 24 * 60 * 60,
    })

    return response
  } catch (error) {
    logError('Token refresh error', error instanceof Error ? error.message : String(error), 'AUTH')
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}
