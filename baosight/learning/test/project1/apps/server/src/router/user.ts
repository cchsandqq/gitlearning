import { z } from 'zod'
import { router, adminProcedure } from './index'
import { prisma } from '../lib/prisma'

export const userRouter = router({
  list: adminProcedure.query(async () => {
    return prisma.user.findMany({
      select: { id: true, email: true, username: true, role: true, avatar: true, position: true, department: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    })
  }),

  updateRole: adminProcedure
    .input(z.object({ userId: z.string(), role: z.enum(['ADMIN', 'AGENT', 'USER']) }))
    .mutation(async ({ input }) => {
      return prisma.user.update({
        where: { id: input.userId },
        data: { role: input.role },
        select: { id: true, email: true, username: true, role: true },
      })
    }),
})
