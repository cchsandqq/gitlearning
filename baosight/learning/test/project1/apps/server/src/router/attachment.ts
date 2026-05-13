import { z } from 'zod'
import { TRPCError } from '@trpc/server'
import { router, protectedProcedure } from './index'
import { prisma } from '../lib/prisma'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'

const UPLOAD_DIR = path.join(process.cwd(), 'uploads')
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']
const MAX_SIZE = 20 * 1024 * 1024

export const attachmentRouter = router({
  upload: protectedProcedure
    .input(z.object({
      ticketId: z.string(),
      filename: z.string(),
      mimetype: z.string(),
      size: z.number(),
      data: z.string(), // base64
    }))
    .mutation(async ({ ctx, input }) => {
      const ticket = await prisma.ticket.findUnique({ where: { id: input.ticketId } })
      if (!ticket) throw new TRPCError({ code: 'NOT_FOUND' })
      if (!ALLOWED_TYPES.includes(input.mimetype)) throw new TRPCError({ code: 'BAD_REQUEST', message: '不支持的文件类型' })
      if (input.size > MAX_SIZE) throw new TRPCError({ code: 'BAD_REQUEST', message: '文件超过 20MB 限制' })

      await mkdir(UPLOAD_DIR, { recursive: true })
      const ext = path.extname(input.filename)
      const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`
      const filePath = path.join(UPLOAD_DIR, uniqueName)
      await writeFile(filePath, Buffer.from(input.data, 'base64'))

      return prisma.attachment.create({
        data: {
          filename: input.filename,
          path: `/uploads/${uniqueName}`,
          mimetype: input.mimetype,
          size: input.size,
          ticketId: input.ticketId,
          uploaderId: ctx.user.userId,
        },
      })
    }),

  list: protectedProcedure
    .input(z.object({ ticketId: z.string() }))
    .query(async ({ input }) => {
      return prisma.attachment.findMany({
        where: { ticketId: input.ticketId },
        include: { uploader: { select: { id: true, username: true } } },
      })
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const att = await prisma.attachment.findUnique({ where: { id: input.id } })
      if (!att) throw new TRPCError({ code: 'NOT_FOUND' })
      if (ctx.user.role !== 'ADMIN' && att.uploaderId !== ctx.user.userId) {
        throw new TRPCError({ code: 'FORBIDDEN' })
      }
      await prisma.attachment.delete({ where: { id: input.id } })
    }),
})
