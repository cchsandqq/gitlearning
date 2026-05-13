import { initTRPC, TRPCError } from '@trpc/server'
import { Context } from '../context'
import { authRouter } from './auth'
import { ticketRouter } from './ticket'
import { commentRouter } from './comment'
import { attachmentRouter } from './attachment'
import { userRouter } from './user'

const t = initTRPC.context<Context>().create()

export const router = t.router
export const publicProcedure = t.procedure

export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED' })
  }
  return next({ ctx: { ...ctx, user: ctx.user } })
})

export const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'ADMIN') {
    throw new TRPCError({ code: 'FORBIDDEN' })
  }
  return next({ ctx })
})

export const appRouter = router({
  auth: authRouter,
  ticket: ticketRouter,
  comment: commentRouter,
  attachment: attachmentRouter,
  user: userRouter,
})

export type AppRouter = typeof appRouter
