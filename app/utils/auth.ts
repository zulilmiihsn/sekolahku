/**
 * Authentication boundary for the app: resolves the caller from the
 * access-token cookie or `Authorization: Bearer` header, enforces the
 * admin role for API routes, and verifies the session for server
 * components (admin pages/layout).
 */
import { cookies } from 'next/headers'
import { type NextRequest, NextResponse } from 'next/server'
import { extractTokenFromHeader, type JWTPayload, verifyToken } from './jwt'
import { logError } from './logger'
import { supabaseAdmin } from './supabaseAdmin'

async function verifyActiveUser(token: string): Promise<JWTPayload | null> {
  const payload = verifyToken(token, 'access')
  if (!payload) return null

  const { data: user, error } = await supabaseAdmin
    .from('User')
    .select('id, username, role, is_active')
    .eq('id', payload.userId)
    .single()

  if (error || !user || !user.is_active) {
    return null
  }

  // Always use the live role & username from the database so demoted admins lose privileges immediately.
  return {
    ...payload,
    username: user.username,
    role: user.role,
  }
}

/** Authenticates an incoming API request via httpOnly cookie or Bearer header. */
export async function authenticateToken(request: NextRequest): Promise<JWTPayload | null> {
  try {
    const cookieToken = request.cookies.get('access_token')?.value
    const headerToken = extractTokenFromHeader(request.headers.get('authorization') || undefined)
    const token = cookieToken || headerToken

    if (!token) return null
    return await verifyActiveUser(token)
  } catch (error) {
    logError('Authentication error', error instanceof Error ? error.message : String(error), 'AUTH')
    return null
  }
}

export async function requireAdmin(request: NextRequest): Promise<JWTPayload | null> {
  const user = await authenticateToken(request)
  if (user?.role !== 'admin') return null
  return user
}

/** Guards an admin API route; returns a 401/403 response if unauthorized. */
export async function guardAdmin(
  request: NextRequest
): Promise<{ user: JWTPayload; response: null } | { user: null; response: NextResponse }> {
  const user = await authenticateToken(request)
  if (!user) {
    return {
      user: null,
      response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    }
  }
  if (user.role !== 'admin') {
    return {
      user: null,
      response: NextResponse.json({ error: 'Forbidden' }, { status: 403 }),
    }
  }
  return { user, response: null }
}

/** Server Component helper to verify the admin session cookie. */
export async function verifyAdminSession(): Promise<JWTPayload | null> {
  try {
    const cookieStore = await cookies()
    const accessToken = cookieStore.get('access_token')?.value
    if (accessToken) {
      const user = await verifyActiveUser(accessToken)
      if (user?.role === 'admin') return user
    }
    return null
  } catch {
    return null
  }
}
