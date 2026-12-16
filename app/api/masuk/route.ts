import bcrypt from 'bcryptjs'
import { type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { generateTokenPair } from '../../utils/jwt'
import { logError } from '../../utils/logger'
import { checkDistributedRateLimit } from '../../utils/rateLimit'
import { supabaseAdmin } from '../../utils/supabaseAdmin'

// Dummy bcrypt hash evaluated when username is absent to neutralize timing enumeration.
const DUMMY_BCRYPT_HASH = '$2b$10$CwTycUXWue0Thq9StjUM0uJ8uW7b1f0iC6x8yZ2Q6p3v1k9n7m4qW'

const loginSchema = z.object({
  username: z.string().trim().min(1, 'Username wajib diisi'),
  password: z.string().min(1, 'Password wajib diisi'),
})

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  path: '/',
}

export async function POST(req: NextRequest) {
  const limited = await checkDistributedRateLimit(req, 'login', 5, 15 * 60 * 1000)
  if (limited) return limited

  try {
    const body = await req.json()
    const parsed = loginSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Input tidak valid' },
        { status: 400 }
      )
    }

    const { username, password } = parsed.data

    const { data: user, error } = await supabaseAdmin
      .from('User')
      .select('id, username, password, role, is_active')
      .eq('username', username)
      .single()

    if (error || !user) {
      await bcrypt.compare(password, DUMMY_BCRYPT_HASH)
      return NextResponse.json({ error: 'Username atau password salah' }, { status: 401 })
    }

    const valid = await bcrypt.compare(password, user.password)
    if (!valid || !user.is_active) {
      return NextResponse.json({ error: 'Username atau password salah' }, { status: 401 })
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
    logError('Login error', error instanceof Error ? error.message : String(error), 'AUTH')
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}
