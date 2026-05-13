import { prisma } from './lib/prisma'
import type { AuthUser } from './middleware/auth'

export interface Context {
  prisma: typeof prisma
  user?: AuthUser
}

export async function createContext(): Promise<Context> {
  return { prisma }
}
