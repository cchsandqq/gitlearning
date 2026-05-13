import jwt from 'jsonwebtoken'

function getSecret(name: string): string {
  const value = process.env[name]
  if (!value) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error(`Missing required env var: ${name}`)
    }
    return name === 'JWT_SECRET' ? 'dev-secret' : 'dev-refresh-secret'
  }
  return value
}

const SECRET = getSecret('JWT_SECRET')
const REFRESH_SECRET = getSecret('JWT_REFRESH_SECRET')

export function signAccessToken(payload: { userId: string; role: string; tokenVersion?: number }) {
  return jwt.sign(payload, SECRET, { expiresIn: '15m' })
}

export function signRefreshToken(payload: { userId: string; tokenVersion: number }) {
  return jwt.sign(payload, REFRESH_SECRET, { expiresIn: '7d' })
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, SECRET) as { userId: string; role: string }
}

export function verifyRefreshToken(token: string) {
  return jwt.verify(token, REFRESH_SECRET) as { userId: string; tokenVersion: number }
}
