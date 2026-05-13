import { z } from 'zod'
import { TRPCError } from '@trpc/server'
import { router, protectedProcedure } from './index'
import { prisma } from '../lib/prisma'

export const commentRouter = router({
  create: protectedProcedure
    .input(z.object({ ticketId: z.string(), content: z.string().min(1).max(2000) }))
    .mutation(async ({ ctx, input }) => {
      const ticket = await prisma.ticket.findUnique({ where: { id: input.ticketId } })
      if (!ticket) throw new TRPCError({ code: 'NOT_FOUND' })
      if (ctx.user.role === 'USER' && ticket.creatorId !== ctx.user.userId) {
        throw new TRPCError({ code: 'FORBIDDEN' })
      }
      return prisma.comment.create({
        data: { content: input.content, ticketId: input.ticketId, authorId: ctx.user.userId },
        include: { author: { select: { id: true, username: true, avatar: true } } },
      })
    }),

  list: protectedProcedure
    .input(z.object({ ticketId: z.string() }))
    .query(async ({ ctx, input }) => {
      const ticket = await prisma.ticket.findUnique({ where: { id: input.ticketId } })
      if (!ticket) throw new TRPCError({ code: 'NOT_FOUND' })
      if (ctx.user.role === 'USER' && ticket.creatorId !== ctx.user.userId) {
        throw new TRPCError({ code: 'FORBIDDEN' })
      }
      return prisma.comment.findMany({
        where: { ticketId: input.ticketId },
        include: { author: { select: { id: true, username: true, avatar: true } } },
        orderBy: { createdAt: 'asc' },
      })
    }),
})
