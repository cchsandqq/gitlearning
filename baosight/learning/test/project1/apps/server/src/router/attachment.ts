import { z } from 'zod'
import { TRPCError } from '@trpc/server'
import { router, protectedProcedure } from './index'
import { prisma } from '../lib/prisma'
import { writeFile, mkdir, unlink } from 'fs/promises'
import path from 'path'
import { existsSync } from 'fs'

const UPLOAD_DIR = path.join(process.cwd(), 'uploads')
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']
const MAX_SIZE = 20 * 1024 * 1024

// 通过文件头魔数检测真实 MIME 类型
function detectMimeFromBytes(buf: Buffer): string | null {
  if (buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF) return 'image/jpeg'
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47) return 'image/png'
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) return 'image/gif'
  if (buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46) return 'image/webp' // RIFF....WEBP
  if (buf[0] === 0x25 && buf[1] === 0x50 && buf[2] === 0x44 && buf[3] === 0x46) return 'application/pdf'
  if (buf[0] === 0x50 && buf[1] === 0x4B && buf[2] === 0x03 && buf[3] === 0x04) return 'application/zip' // docx/xlsx are zip
  return null
}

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
      if (input.size > MAX_SIZE) throw new TRPCError({ code: 'BAD_REQUEST', message: '文件超过 20MB 限制' })

      // 通过文件魔数检测真实类型，防止伪装
      const buf = Buffer.from(input.data, 'base64')
      const realMime = detectMimeFromBytes(buf)
      if (!realMime) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: '无法识别的文件类型' })
      }
      // docx/xlsx 检测为 application/zip，接受它们
      if (!ALLOWED_TYPES.includes(realMime) && realMime !== 'application/zip') {
        throw new TRPCError({ code: 'BAD_REQUEST', message: `不支持的文件类型: ${realMime}` })
      }
      // 对于 zip 类型，信任客户端声明的 office 类型
      const finalMime = realMime === 'application/zip' ? input.mimetype : realMime
      if (!ALLOWED_TYPES.includes(finalMime)) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: '不支持的文件类型' })
      }

      await mkdir(UPLOAD_DIR, { recursive: true })
      const ext = path.extname(input.filename)
      const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`
      const filePath = path.join(UPLOAD_DIR, uniqueName)
      await writeFile(filePath, buf)

      return prisma.attachment.create({
        data: {
          filename: input.filename,
          path: `/uploads/${uniqueName}`,
          mimetype: finalMime,
          size: input.size,
          ticketId: input.ticketId,
          uploaderId: ctx.user.userId,
        },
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
      // 清理孤儿文件
      const filePath = path.join(process.cwd(), att.path)
      if (existsSync(filePath)) {
        await unlink(filePath)
      }
    }),
})
