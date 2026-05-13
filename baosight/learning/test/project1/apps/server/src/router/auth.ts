import { z } from 'zod'
import { TRPCError } from '@trpc/server'
import jwt from 'jsonwebtoken'
import { router, publicProcedure, protectedProcedure } from './index'
import { prisma } from '../lib/prisma'
import { hashPassword, comparePassword } from '../lib/password'
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../lib/jwt'

export const authRouter = router({
  register: publicProcedure
    .input(z.object({
      email: z.string().email(),
      username: z.string().min(2).max(50),
      password: z.string().min(6).max(100),
    }))
    .mutation(async ({ input }) => {
      const existing = await prisma.user.findFirst({
        where: { OR: [{ email: input.email }, { username: input.username }] },
      })
      if (existing) {
        throw new TRPCError({ code: 'CONFLICT', message: '邮箱或用户名已存在' })
      }
      const user = await prisma.user.create({
        data: {
          email: input.email,
          username: input.username,
          passwordHash: await hashPassword(input.password),
        },
      })
      const accessToken = signAccessToken({ userId: user.id, role: user.role, tokenVersion: user.tokenVersion })
      const refreshToken = signRefreshToken({ userId: user.id, tokenVersion: user.tokenVersion })
      return {
        user: { id: user.id, email: user.email, username: user.username, role: user.role, avatar: user.avatar, position: user.position, department: user.department },
        accessToken,
        refreshToken,
      }
    }),

  login: publicProcedure
    .input(z.object({ email: z.string().email(), password: z.string() }))
    .mutation(async ({ input }) => {
      const user = await prisma.user.findUnique({ where: { email: input.email } })
      if (!user || !(await comparePassword(input.password, user.passwordHash))) {
        throw new TRPCError({ code: 'UNAUTHORIZED', message: '邮箱或密码错误' })
      }
      const accessToken = signAccessToken({ userId: user.id, role: user.role, tokenVersion: user.tokenVersion })
      const refreshToken = signRefreshToken({ userId: user.id, tokenVersion: user.tokenVersion })
      return {
        user: { id: user.id, email: user.email, username: user.username, role: user.role, avatar: user.avatar, position: user.position, department: user.department },
        accessToken,
        refreshToken,
      }
    }),

  refreshToken: publicProcedure
    .input(z.object({ refreshToken: z.string() }))
    .mutation(async ({ input }) => {
      let payload: { userId: string; tokenVersion: number }
      try {
        payload = verifyRefreshToken(input.refreshToken)
      } catch (e) {
        if (e instanceof jwt.JsonWebTokenError || e instanceof jwt.TokenExpiredError) {
          throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Refresh token 无效或已过期' })
        }
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Token 验证失败' })
      }
      try {
        const user = await prisma.user.findUnique({ where: { id: payload.userId } })
        if (!user || user.tokenVersion !== payload.tokenVersion) {
          throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Token 已失效' })
        }
        return {
          accessToken: signAccessToken({ userId: user.id, role: user.role, tokenVersion: user.tokenVersion }),
          refreshToken: signRefreshToken({ userId: user.id, tokenVersion: user.tokenVersion }),
        }
      } catch (e) {
        if (e instanceof TRPCError) throw e
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: '刷新失败' })
      }
    }),

  me: protectedProcedure.query(async ({ ctx }) => {
    const user = await prisma.user.findUnique({ where: { id: ctx.user.userId } })
    if (!user) throw new TRPCError({ code: 'NOT_FOUND' })
    return { id: user.id, email: user.email, username: user.username, role: user.role, avatar: user.avatar, position: user.position, department: user.department }
  }),
})
