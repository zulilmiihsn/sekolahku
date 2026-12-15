/**
 * JWT issuance and verification with strict token-type separation:
 * access and refresh tokens carry different `type` claims, and
 * verification requires the expected type so the two cannot be
 * substituted for each other.
 */
import jwt from 'jsonwebtoken'
import { getServerEnv } from './env'
import { logError } from './logger'

export type TokenType = 'access' | 'refresh'

export interface JWTPayload {
  userId: string
  username: string
  role: string
  type: TokenType
  iat?: number
  exp?: number
}

export interface TokenPair {
  accessToken: string
  refreshToken: string
}

type TokenSubject = Omit<JWTPayload, 'type' | 'iat' | 'exp'>

const JWT_ISSUER = 'sekolah-modern'
const JWT_AUDIENCE = 'sekolah-modern-users'

export function generateAccessToken(payload: TokenSubject): string {
  const { JWT_SECRET } = getServerEnv()
  return jwt.sign({ ...payload, type: 'access' as const }, JWT_SECRET, {
    expiresIn: '15m',
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  })
}

export function generateRefreshToken(payload: TokenSubject): string {
  const { JWT_SECRET } = getServerEnv()
  return jwt.sign({ ...payload, type: 'refresh' as const }, JWT_SECRET, {
    expiresIn: '7d',
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  })
}

export function generateTokenPair(payload: TokenSubject): TokenPair {
  return {
    accessToken: generateAccessToken(payload),
    refreshToken: generateRefreshToken(payload),
  }
}

export function verifyToken(token: string, expectedType?: TokenType): JWTPayload | null {
  try {
    const { JWT_SECRET } = getServerEnv()
    const decoded = jwt.verify(token, JWT_SECRET, {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    }) as JWTPayload

    if (expectedType && decoded.type !== expectedType) {
      return null
    }
    return decoded
  } catch (error) {
    logError(
      'Token verification failed',
      error instanceof Error ? error.message : String(error),
      'JWT'
    )
    return null
  }
}

export function extractTokenFromHeader(authHeader: string | undefined): string | null {
  if (!authHeader?.startsWith('Bearer ')) {
    return null
  }
  return authHeader.slice(7).trim() || null
}
