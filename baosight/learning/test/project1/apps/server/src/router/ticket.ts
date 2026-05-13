import { z } from 'zod'
import { TRPCError } from '@trpc/server'
import { router, protectedProcedure, adminProcedure } from './index'
import { prisma } from '../lib/prisma'

const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  PENDING: ['IN_PROGRESS'],
  IN_PROGRESS: ['RESOLVED'],
  RESOLVED: ['CLOSED'],
}

export const ticketRouter = router({
  stats: protectedProcedure.query(async ({ ctx }) => {
    const today = new Date(); today.setHours(0, 0, 0, 0)
    const whereCreator = ctx.user.role === 'USER' ? { creatorId: ctx.user.userId } : {}
    const [todayNew, pending, inProgress, closed] = await Promise.all([
      prisma.ticket.count({ where: { createdAt: { gte: today }, ...whereCreator } }),
      prisma.ticket.count({ where: { status: 'PENDING', ...whereCreator } }),
      prisma.ticket.count({ where: { status: 'IN_PROGRESS', ...whereCreator } }),
      prisma.ticket.count({ where: { status: 'CLOSED', ...whereCreator } }),
    ])
    return { todayNew, pending, inProgress, closed }
  }),

  list: protectedProcedure
    .input(z.object({
      status: z.enum(['PENDING','IN_PROGRESS','RESOLVED','CLOSED']).optional(),
      priority: z.enum(['LOW','MEDIUM','HIGH','CRITICAL']).optional(),
      assigneeId: z.string().optional(),
      search: z.string().optional(),
      page: z.number().default(1),
      pageSize: z.number().default(20),
    }))
    .query(async ({ ctx, input }) => {
      const where: any = {}
      if (input.status) where.status = input.status
      if (input.priority) where.priority = input.priority
      if (input.assigneeId) where.assigneeId = input.assigneeId
      if (input.search) {
        where.OR = [
          { title: { contains: input.search } },
          { id: { contains: input.search } },
        ]
      }
      if (ctx.user.role === 'USER') where.creatorId = ctx.user.userId

      const [items, total] = await Promise.all([
        prisma.ticket.findMany({
          where,
          include: { creator: { select: { id: true, username: true, avatar: true } }, assignee: { select: { id: true, username: true, avatar: true } } },
          orderBy: { createdAt: 'desc' },
          skip: (input.page - 1) * input.pageSize,
          take: input.pageSize,
        }),
        prisma.ticket.count({ where }),
      ])
      return { items, total }
    }),

  byId: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const ticket = await prisma.ticket.findUnique({
        where: { id: input.id },
        include: {
          creator: { select: { id: true, username: true, avatar: true } },
          assignee: { select: { id: true, username: true, avatar: true } },
          comments: { include: { author: { select: { id: true, username: true, avatar: true } } }, orderBy: { createdAt: 'asc' } },
          attachments: { include: { uploader: { select: { id: true, username: true } } } },
        },
      })
      if (!ticket) throw new TRPCError({ code: 'NOT_FOUND' })
      if (ctx.user.role === 'USER' && ticket.creatorId !== ctx.user.userId) {
        throw new TRPCError({ code: 'FORBIDDEN' })
      }
      return ticket
    }),

  create: protectedProcedure
    .input(z.object({
      title: z.string().min(1).max(200),
      description: z.string().min(1).max(2000),
      category: z.string().optional(),
      priority: z.enum(['LOW','MEDIUM','HIGH','CRITICAL']).optional(),
      dueDate: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      return prisma.ticket.create({
        data: {
          title: input.title,
          description: input.description,
          category: input.category || '其他',
          priority: input.priority || 'MEDIUM',
          dueDate: input.dueDate ? new Date(input.dueDate) : null,
          creatorId: ctx.user.userId,
        },
      })
    }),

  update: protectedProcedure
    .input(z.object({
      id: z.string(),
      title: z.string().min(1).max(200).optional(),
      description: z.string().min(1).max(2000).optional(),
      category: z.string().optional(),
      priority: z.enum(['LOW','MEDIUM','HIGH','CRITICAL']).optional(),
      status: z.enum(['PENDING','IN_PROGRESS','RESOLVED','CLOSED']).optional(),
      assigneeId: z.string().nullable().optional(),
      dueDate: z.string().nullable().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const ticket = await prisma.ticket.findUnique({ where: { id: input.id } })
      if (!ticket) throw new TRPCError({ code: 'NOT_FOUND' })

      // 权限检查：只有管理员可以分配工单
      if (input.assigneeId !== undefined && ctx.user.role !== 'ADMIN') {
        throw new TRPCError({ code: 'FORBIDDEN', message: '只有管理员可以分配工单' })
      }

      // 状态流转校验
      if (input.status && input.status !== ticket.status) {
        const allowed = ALLOWED_TRANSITIONS[ticket.status] || []
        if (!allowed.includes(input.status)) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: `不能从 ${ticket.status} 转换到 ${input.status}` })
        }
        // 权限：ADMIN 全可转，AGENT 只能转自己负责的，USER 只能 CLOSE 自己的
        if (ctx.user.role === 'AGENT' && ticket.assigneeId !== ctx.user.userId) {
          throw new TRPCError({ code: 'FORBIDDEN' })
        }
        if (ctx.user.role === 'USER' && (ticket.creatorId !== ctx.user.userId || input.status !== 'CLOSED')) {
          throw new TRPCError({ code: 'FORBIDDEN' })
        }
      }

      // 非 ADMIN 不能修改工单内容字段
      if (ctx.user.role !== 'ADMIN' && (input.title || input.description || input.priority || input.category)) {
        throw new TRPCError({ code: 'FORBIDDEN', message: '只有管理员可以修改工单内容' })
      }

      return prisma.ticket.update({
        where: { id: input.id },
        data: {
          ...(input.title !== undefined && { title: input.title }),
          ...(input.description !== undefined && { description: input.description }),
          ...(input.category !== undefined && { category: input.category }),
          ...(input.priority !== undefined && { priority: input.priority }),
          ...(input.status !== undefined && { status: input.status }),
          ...(input.assigneeId !== undefined && { assigneeId: input.assigneeId }),
          ...(input.dueDate !== undefined && { dueDate: input.dueDate ? new Date(input.dueDate) : null }),
        },
      })
    }),

  delete: adminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input }) => {
      await prisma.ticket.delete({ where: { id: input.id } })
    }),

  suggestAssignees: protectedProcedure.query(async () => {
    return prisma.user.findMany({
      where: { role: { in: ['AGENT', 'ADMIN'] } },
      select: { id: true, username: true, avatar: true, position: true, department: true },
    })
  }),
})
