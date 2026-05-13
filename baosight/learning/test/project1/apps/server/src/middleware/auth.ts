import { TRPCError } from '@trpc/server'
import { verifyAccessToken } from '../lib/jwt'

export interface AuthUser {
  userId: string
  role: 'ADMIN' | 'AGENT' | 'USER'
}

export function authenticate(token: string | undefined): AuthUser {
  if (!token) {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: '未登录' })
  }
  try {
    const payload = verifyAccessToken(token.replace('Bearer ', ''))
    return payload as AuthUser
  } catch {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Token 已过期' })
  }
}

export function requireRole(user: AuthUser, ...roles: string[]) {
  if (!roles.includes(user.role)) {
    throw new TRPCError({ code: 'FORBIDDEN', message: '权限不足' })
  }
}
