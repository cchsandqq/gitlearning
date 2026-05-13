import { z } from 'zod'
import { TRPCError } from '@trpc/server'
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
      const accessToken = signAccessToken({ userId: user.id, role: user.role })
      const refreshToken = signRefreshToken({ userId: user.id })
      return { user: { id: user.id, email: user.email, username: user.username, role: user.role }, accessToken, refreshToken }
    }),

  login: publicProcedure
    .input(z.object({ email: z.string().email(), password: z.string() }))
    .mutation(async ({ input }) => {
      const user = await prisma.user.findUnique({ where: { email: input.email } })
      if (!user || !(await comparePassword(input.password, user.passwordHash))) {
        throw new TRPCError({ code: 'UNAUTHORIZED', message: '邮箱或密码错误' })
      }
      const accessToken = signAccessToken({ userId: user.id, role: user.role })
      const refreshToken = signRefreshToken({ userId: user.id })
      return { user: { id: user.id, email: user.email, username: user.username, role: user.role }, accessToken, refreshToken }
    }),

  refreshToken: publicProcedure
    .input(z.object({ refreshToken: z.string() }))
    .mutation(async ({ input }) => {
      try {
        const payload = verifyRefreshToken(input.refreshToken)
        const user = await prisma.user.findUnique({ where: { id: payload.userId } })
        if (!user) throw new TRPCError({ code: 'UNAUTHORIZED' })
        return {
          accessToken: signAccessToken({ userId: user.id, role: user.role }),
          refreshToken: signRefreshToken({ userId: user.id }),
        }
      } catch {
        throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Refresh token 无效' })
      }
    }),

  me: protectedProcedure.query(async ({ ctx }) => {
    const user = await prisma.user.findUnique({ where: { id: ctx.user.userId } })
    if (!user) throw new TRPCError({ code: 'NOT_FOUND' })
    return { id: user.id, email: user.email, username: user.username, role: user.role, avatar: user.avatar, position: user.position, department: user.department }
  }),
})
