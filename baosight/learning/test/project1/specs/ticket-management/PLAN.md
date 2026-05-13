# FlowDesk 工单管理系统 — 实施计划

> **For agentic workers:** Use subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建 FlowDesk 深色液态玻璃风格工单管理系统，前后端分离，完整 4 页面 + 3 角色 RBAC + 工单状态流转。

**Architecture:** monorepo (pnpm workspace)，`apps/server` Hono + tRPC 后端，`apps/web` React + Vite 前端，PostgreSQL 数据库，Docker Compose 编排。

**Tech Stack:** React 19, Vite, shadcn/ui, Tailwind CSS, Hono, tRPC, Prisma 7, PostgreSQL, JWT, Zustand, pnpm, Docker

---

## 文件结构（所有将创建的文件）

```
project1/
├── pnpm-workspace.yaml
├── package.json
├── docker-compose.yml
├── .env.example
├── apps/
│   ├── server/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── prisma/
│   │   │   └── schema.prisma
│   │   └── src/
│   │       ├── index.ts
│   │       ├── context.ts
│   │       ├── app.ts
│   │       ├── lib/
│   │       │   ├── prisma.ts
│   │       │   ├── jwt.ts
│   │       │   └── password.ts
│   │       ├── middleware/
│   │       │   └── auth.ts
│   │       └── router/
│   │           ├── index.ts
│   │           ├── auth.ts
│   │           ├── ticket.ts
│   │           ├── comment.ts
│   │           ├── attachment.ts
│   │           └── user.ts
│   └── web/
│       ├── package.json
│       ├── vite.config.ts
│       ├── tsconfig.json
│       ├── index.html
│       ├── tailwind.config.ts
│       ├── postcss.config.js
│       └── src/
│           ├── main.tsx
│           ├── App.tsx
│           ├── api/trpc.ts
│           ├── stores/auth.ts
│           ├── styles/globals.css
│           ├── components/
│           │   ├── Layout.tsx
│           │   ├── Sidebar.tsx
│           │   ├── Header.tsx
│           │   ├── StatusBadge.tsx
│           │   ├── PriorityDot.tsx
│           │   ├── StatusProgress.tsx
│           │   ├── Avatar.tsx
│           │   ├── StatCard.tsx
│           │   ├── TicketTable.tsx
│           │   ├── FilterBar.tsx
│           │   ├── CommentSection.tsx
│           │   ├── AttachmentDropzone.tsx
│           │   └── GlassPanel.tsx
│           └── pages/
│               ├── LoginPage.tsx
│               ├── DashboardPage.tsx
│               ├── TicketNewPage.tsx
│               ├── TicketDetailPage.tsx
│               └── AdminUsersPage.tsx
```

---

## Phase 0: 项目基础设施

### Task 0.1: Monorepo 根配置

**Files:**
- Create: `package.json`
- Create: `pnpm-workspace.yaml`
- Create: `.env.example`
- Create: `docker-compose.yml`

- [ ] **Step 1: 创建 pnpm-workspace.yaml**

```yaml
packages:
  - "apps/*"
```

- [ ] **Step 2: 创建根 package.json**

```json
{
  "name": "flowdesk",
  "private": true,
  "scripts": {
    "dev": "pnpm --parallel -r dev",
    "build": "pnpm -r build",
    "db:push": "pnpm --filter server db:push",
    "db:generate": "pnpm --filter server db:generate"
  }
}
```

- [ ] **Step 3: 创建 .env.example**

```
DATABASE_URL="postgresql://flowdesk:flowdesk@localhost:5432/flowdesk"
JWT_SECRET="change-me-in-production"
JWT_REFRESH_SECRET="change-me-too"
```

- [ ] **Step 4: 创建 docker-compose.yml**

```yaml
version: "3.9"
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: flowdesk
      POSTGRES_PASSWORD: flowdesk
      POSTGRES_DB: flowdesk
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data

volumes:
  pgdata:
```

- [ ] **Step 5: Commit**

---

### Task 0.2: 后端项目初始化

**Files:**
- Create: `apps/server/package.json`
- Create: `apps/server/tsconfig.json`

- [ ] **Step 1: 创建 apps/server/package.json**

```json
{
  "name": "server",
  "private": true,
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "db:generate": "prisma generate",
    "db:push": "prisma db push",
    "db:studio": "prisma studio"
  },
  "dependencies": {
    "@hono/node-server": "^1.13.0",
    "@prisma/client": "^7.0.0",
    "@trpc/server": "^11.0.0",
    "bcryptjs": "^2.4.3",
    "hono": "^4.6.0",
    "jsonwebtoken": "^9.0.2",
    "trpc-hono": "^0.0.3",
    "zod": "^3.24.0"
  },
  "devDependencies": {
    "@types/bcryptjs": "^2.4.6",
    "@types/jsonwebtoken": "^9.0.7",
    "prisma": "^7.0.0",
    "tsx": "^4.19.0",
    "typescript": "^5.7.0"
  }
}
```

- [ ] **Step 2: 创建 apps/server/tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true,
    "outDir": "dist",
    "rootDir": "src",
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

- [ ] **Step 3: pnpm install**

Run: `pnpm install`
Expected: dependencies installed

- [ ] **Step 4: Commit**

---

### Task 0.3: 前端项目初始化

**Files:**
- Create: `apps/web/package.json`
- Create: `apps/web/vite.config.ts`
- Create: `apps/web/tsconfig.json`
- Create: `apps/web/index.html`
- Create: `apps/web/tailwind.config.ts`
- Create: `apps/web/postcss.config.js`

- [ ] **Step 1: 创建 apps/web/package.json**

```json
{
  "name": "web",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "@tanstack/react-query": "^5.60.0",
    "@trpc/client": "^11.0.0",
    "@trpc/react-query": "^11.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "react-router-dom": "^7.0.0",
    "zustand": "^5.0.0",
    "lucide-react": "^0.460.0",
    "clsx": "^2.1.1",
    "tailwind-merge": "^2.6.0"
  },
  "devDependencies": {
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@vitejs/plugin-react": "^4.3.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0",
    "tailwindcss": "^3.4.0",
    "typescript": "^5.7.0",
    "vite": "^6.0.0"
  }
}
```

- [ ] **Step 2: 创建 vite.config.ts**

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/trpc': 'http://localhost:3000',
    },
  },
})
```

- [ ] **Step 3: 创建 tailwind.config.ts**

```typescript
import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        glass: {
          bg: 'rgba(22, 27, 38, 0.75)',
          sidebar: 'rgba(18, 22, 32, 0.85)',
          border: 'rgba(255, 255, 255, 0.08)',
        },
      },
    },
  },
  plugins: [],
} satisfies Config
```

- [ ] **Step 4: 创建 index.html** — 标准 Vite React 入口 HTML

- [ ] **Step 5: pnpm install**

- [ ] **Step 6: Commit**

---

## Phase 1: 数据库 & Prisma

### Task 1.1: Prisma Schema

**Files:**
- Create: `apps/server/prisma/schema.prisma`
- Create: `apps/server/src/lib/prisma.ts`

- [ ] **Step 1: 创建 schema.prisma**（内容来自 DESIGN.md 数据模型）

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  ADMIN
  AGENT
  USER
}

enum Priority {
  LOW
  MEDIUM
  HIGH
  CRITICAL
}

enum Status {
  PENDING
  IN_PROGRESS
  RESOLVED
  CLOSED
}

model User {
  id           String   @id @default(cuid())
  email        String   @unique
  username     String   @unique
  passwordHash String
  role         Role     @default(USER)
  avatar       String?
  position     String?
  department   String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  createdTickets  Ticket[]    @relation("creator")
  assignedTickets Ticket[]    @relation("assignee")
  comments        Comment[]
  attachments     Attachment[]
}

model Ticket {
  id          String    @id @default(cuid())
  title       String
  description String    @db.Text
  category    String    @default("其他")
  priority    Priority  @default(MEDIUM)
  status      Status    @default(PENDING)
  dueDate     DateTime?
  creatorId   String
  creator     User      @relation("creator", fields: [creatorId], references: [id])
  assigneeId  String?
  assignee    User?     @relation("assignee", fields: [assigneeId], references: [id])
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  comments    Comment[]
  attachments Attachment[]
}

model Comment {
  id        String   @id @default(cuid())
  content   String   @db.Text
  ticketId  String
  ticket    Ticket   @relation(fields: [ticketId], references: [id], onDelete: Cascade)
  authorId  String
  author    User     @relation(fields: [authorId], references: [id])
  createdAt DateTime @default(now())
}

model Attachment {
  id         String   @id @default(cuid())
  filename   String
  path       String
  mimetype   String
  size       Int
  ticketId   String
  ticket     Ticket   @relation(fields: [ticketId], references: [id], onDelete: Cascade)
  uploaderId String
  uploader   User     @relation(fields: [uploaderId], references: [id])
  createdAt  DateTime @default(now())
}
```

- [ ] **Step 2: 创建 apps/server/src/lib/prisma.ts**

```typescript
import { PrismaClient } from '@prisma/client'

export const prisma = new PrismaClient()
```

- [ ] **Step 3: 运行 prisma generate + db push**

Run: `pnpm db:generate && pnpm db:push`

- [ ] **Step 4: Commit**

---

## Phase 2: 认证系统

### Task 2.1: JWT 和密码工具库

**Files:**
- Create: `apps/server/src/lib/jwt.ts`
- Create: `apps/server/src/lib/password.ts`

- [ ] **Step 1: 创建 jwt.ts**

```typescript
import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'dev-secret'
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret'

export function signAccessToken(payload: { userId: string; role: string }) {
  return jwt.sign(payload, SECRET, { expiresIn: '15m' })
}

export function signRefreshToken(payload: { userId: string }) {
  return jwt.sign(payload, REFRESH_SECRET, { expiresIn: '7d' })
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, SECRET) as { userId: string; role: string }
}

export function verifyRefreshToken(token: string) {
  return jwt.verify(token, REFRESH_SECRET) as { userId: string }
}
```

- [ ] **Step 2: 创建 password.ts**

```typescript
import bcrypt from 'bcryptjs'

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12)
}

export async function comparePassword(password: string, hash: string) {
  return bcrypt.compare(password, hash)
}
```

- [ ] **Step 3: Commit**

---

### Task 2.2: Auth Middleware

**Files:**
- Create: `apps/server/src/middleware/auth.ts`

- [ ] **Step 1: 创建认证中间件**

```typescript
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
```

- [ ] **Step 2: Commit**

---

### Task 2.3: Auth Router (register, login, refresh, me)

**Files:**
- Create: `apps/server/src/router/auth.ts`

**Deps:** Task 2.1, 2.2

- [ ] **Step 1: 创建 auth router**

```typescript
import { z } from 'zod'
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
```

- [ ] **Step 2: Commit**

---

### Task 2.4: tRPC Context + App Entry

**Files:**
- Create: `apps/server/src/context.ts`
- Create: `apps/server/src/app.ts`
- Create: `apps/server/src/router/index.ts`
- Create: `apps/server/src/index.ts`

- [ ] **Step 1: 创建 context.ts**

```typescript
import { prisma } from './lib/prisma'
import type { AuthUser } from './middleware/auth'

export interface Context {
  prisma: typeof prisma
  user?: AuthUser
}

export async function createContext(): Promise<Context> {
  return { prisma }
}
```

- [ ] **Step 2: 创建 router/index.ts** — 定义 tRPC router 基类和 procedure 构建器

```typescript
import { initTRPC, TRPCError } from '@trpc/server'
import { Context } from '../context'
import { authenticate } from '../middleware/auth'

const t = initTRPC.context<Context>().create()

export const router = t.router
export const publicProcedure = t.procedure

const enforceAuth = t.middleware(({ ctx, next }) => {
  // Token 从 header 或 cookie 获取的逻辑在 app.ts 中处理
  return next({ ctx: { ...ctx } })
})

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
```

- [ ] **Step 3: 创建 authRouter 并组装 appRouter**

```typescript
// 在 router/index.ts 末尾
import { authRouter } from './auth'

export const appRouter = router({
  auth: authRouter,
  // ticket, comment, attachment, user routers 后续添加
})

export type AppRouter = typeof appRouter
```

- [ ] **Step 4: 创建 app.ts**

```typescript
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { trpcServer } from '@hono/trpc-server'
import { appRouter } from './router'
import { createContext } from './context'
import { authenticate } from './middleware/auth'

const app = new Hono()

app.use('/*', cors({ origin: 'http://localhost:5173', credentials: true }))

app.use('/trpc/*', async (c, next) => {
  const authHeader = c.req.header('authorization')
  const ctx = await createContext()
  if (authHeader) {
    try {
      ctx.user = authenticate(authHeader)
    } catch {}
  }
  c.set('trpcCtx', ctx)
  await next()
})

app.use('/trpc/*', trpcServer({ router: appRouter, createContext: (c) => c.get('trpcCtx') }))

export default app
```

- [ ] **Step 5: 创建 index.ts**

```typescript
import { serve } from '@hono/node-server'
import app from './app'

serve({ fetch: app.fetch, port: 3000 }, (info) => {
  console.log(`Server running at http://localhost:${info.port}`)
})
```

- [ ] **Step 6: 启动后端验证**

Run: `pnpm --filter server dev`
Expected: Server running at http://localhost:3000

- [ ] **Step 7: Commit**

---

## Phase 3: 工单 CRUD + 状态流转

### Task 3.1: Ticket Router

**Files:**
- Create: `apps/server/src/router/ticket.ts`
- Modify: `apps/server/src/router/index.ts` (add ticket router)

**Deps:** Task 2.4

- [ ] **Step 1: 创建 ticket router**

```typescript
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
    const [todayNew, pending, inProgress, closed] = await Promise.all([
      prisma.ticket.count({ where: { createdAt: { gte: today } } }),
      prisma.ticket.count({ where: { status: 'PENDING' } }),
      prisma.ticket.count({ where: { status: 'IN_PROGRESS' } }),
      prisma.ticket.count({ where: { status: 'CLOSED' } }),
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
          include: { creator: true, assignee: true },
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
        include: { creator: true, assignee: true, comments: { include: { author: true }, orderBy: { createdAt: 'asc' } }, attachments: true },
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

      // 权限检查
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
```

- [ ] **Step 2: 更新 router/index.ts 注册 ticketRouter**

在 appRouter 中添加 `ticket: ticketRouter`

- [ ] **Step 3: Commit**

---

## Phase 4: 评论 & 附件

### Task 4.1: Comment Router

**Files:**
- Create: `apps/server/src/router/comment.ts`

**Deps:** Task 2.4

- [ ] **Step 1: 创建 comment router**

```typescript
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
        include: { author: true },
      })
    }),

  list: protectedProcedure
    .input(z.object({ ticketId: z.string() }))
    .query(async ({ input }) => {
      return prisma.comment.findMany({
        where: { ticketId: input.ticketId },
        include: { author: true },
        orderBy: { createdAt: 'asc' },
      })
    }),
})
```

- [ ] **Step 2: 注册到 appRouter**

- [ ] **Step 3: Commit**

---

### Task 4.2: Attachment Router + 文件上传

**Files:**
- Create: `apps/server/src/router/attachment.ts`

**Deps:** Task 2.4

- [ ] **Step 1: 创建 attachment router**

```typescript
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
        include: { uploader: true },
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
```

- [ ] **Step 2: 注册到 appRouter**

- [ ] **Step 3: Commit**

---

### Task 4.3: User Router (Admin)

**Files:**
- Create: `apps/server/src/router/user.ts`

- [ ] **Step 1: 创建 user router**

```typescript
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
```

- [ ] **Step 2: 注册到 appRouter**

- [ ] **Step 3: Commit**

---

## Phase 5: 前端基础设施

### Task 5.1: 全局样式 (Design System CSS)

**Files:**
- Create: `apps/web/src/styles/globals.css`
- Create: `apps/web/src/main.tsx`

- [ ] **Step 1: 创建 globals.css** — 深色液态玻璃设计系统

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  color-scheme: dark;
}

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background: linear-gradient(135deg, #0a0e17 0%, #111827 100%);
  color: #e4e7ee;
  min-height: 100vh;
}

/* 玻璃面板 */
.glass-panel {
  background: rgba(22, 27, 38, 0.75);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.glass-sidebar {
  background: rgba(18, 22, 32, 0.85);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border-right: 1px solid rgba(255, 255, 255, 0.06);
}

/* 输入框 */
.glass-input {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  color: #e4e7ee;
  padding: 10px 14px;
  font-size: 14px;
  transition: border-color 0.2s;
}
.glass-input:focus {
  outline: none;
  border-color: rgba(107, 109, 252, 0.6);
  box-shadow: 0 0 0 3px rgba(107, 109, 252, 0.1);
}
.glass-input::placeholder {
  color: rgba(255, 255, 255, 0.25);
}

/* 按钮 */
.btn-primary {
  background: linear-gradient(135deg, #6b6dfc, #8b5cf6);
  color: white;
  border: none;
  border-radius: 10px;
  padding: 10px 24px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: opacity 0.2s, transform 0.1s;
}
.btn-primary:hover {
  opacity: 0.9;
}
.btn-primary:active {
  transform: scale(0.98);
}

.btn-secondary {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.15);
  color: #8b93a5;
  border-radius: 10px;
  padding: 10px 24px;
  font-size: 14px;
  cursor: pointer;
  transition: border-color 0.2s;
}
.btn-secondary:hover {
  border-color: rgba(255, 255, 255, 0.3);
  color: #e4e7ee;
}

.btn-danger {
  background: transparent;
  border: 1px solid rgba(239, 68, 68, 0.4);
  color: #ef4444;
  border-radius: 10px;
  padding: 10px 24px;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.2s;
}
.btn-danger:hover {
  background: rgba(239, 68, 68, 0.1);
}

/* 状态标签 */
.status-badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
}
.status-pending  { background: rgba(139, 150, 170, 0.15); color: #8b96aa; }
.status-progress { background: rgba(107, 109, 252, 0.15); color: #6b6dfc; }
.status-resolved { background: rgba(34, 197, 94, 0.15);  color: #22c55e; }
.status-closed   { background: rgba(100, 100, 110, 0.12); color: #6b7280; }

/* 优先级点 */
.priority-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
  margin-right: 6px;
}
.priority-high    { background: #ef4444; }
.priority-medium  { background: #f59e0b; }
.priority-low     { background: #22c55e; }

/* 表格 */
.glass-table {
  width: 100%;
  border-collapse: collapse;
}
.glass-table th {
  color: #8b93a5;
  font-weight: 500;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  text-align: left;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}
.glass-table td {
  padding: 14px 16px;
  font-size: 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
  color: #c4cad4;
}
.glass-table tr:hover td {
  background: rgba(255, 255, 255, 0.02);
}

/* 头像 */
.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.1);
  object-fit: cover;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 500;
  color: white;
  background: rgba(107, 109, 252, 0.3);
}

/* 统计卡片 */
.stat-card {
  @apply glass-panel p-5;
  flex: 1;
}
.stat-card .stat-icon {
  font-size: 24px;
  margin-bottom: 8px;
}
.stat-card .stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #e4e7ee;
  font-feature-settings: "tnum";
}
.stat-card .stat-change {
  font-size: 12px;
  margin-top: 4px;
}
.stat-up { color: #22c55e; }
.stat-down { color: #ef4444; }

/* 状态步骤条 */
.status-steps {
  display: flex;
  align-items: center;
  gap: 0;
}
.step-node {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  position: relative;
  z-index: 1;
}
.step-line {
  flex: 1;
  height: 2px;
  min-width: 40px;
}
.step-completed .step-node { background: #6b6dfc; color: white; }
.step-completed .step-line  { background: #6b6dfc; }
.step-current .step-node   { background: transparent; border: 2px solid #6b6dfc; color: #6b6dfc; box-shadow: 0 0 12px rgba(107, 109, 252, 0.5); }
.step-current .step-line   { background: rgba(255,255,255,0.06); }
.step-future .step-node     { background: transparent; border: 2px solid rgba(255,255,255,0.1); color: rgba(255,255,255,0.2); }
.step-future .step-line     { background: rgba(255,255,255,0.06); }

/* 拖拽上传区 */
.dropzone {
  border: 2px dashed rgba(255, 255, 255, 0.15);
  border-radius: 12px;
  padding: 40px;
  text-align: center;
  transition: border-color 0.2s, background 0.2s;
  cursor: pointer;
}
.dropzone:hover, .dropzone.active {
  border-color: rgba(107, 109, 252, 0.5);
  background: rgba(107, 109, 252, 0.05);
}

/* 滚动条 */
::-webkit-scrollbar {
  width: 6px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 3px;
}
::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.15);
}

/* 骨架屏 */
.skeleton {
  background: linear-gradient(90deg, rgba(255,255,255,0.03) 25%, rgba(255,255,255,0.06) 50%, rgba(255,255,255,0.03) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: 6px;
}
@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
```

- [ ] **Step 2: 创建 main.tsx**

```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './styles/globals.css'

const queryClient = new QueryClient()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
)
```

- [ ] **Step 3: Commit**

---

### Task 5.2: tRPC Client + Auth Store

**Files:**
- Create: `apps/web/src/api/trpc.ts`
- Create: `apps/web/src/stores/auth.ts`
- Create: `apps/web/src/App.tsx`

- [ ] **Step 1: 创建 tRPC client**

```typescript
import { createTRPCReact } from '@trpc/react-query'
import { httpBatchLink } from '@trpc/client'
import type { AppRouter } from '../../../server/src/router'

export const trpc = createTRPCReact<AppRouter>()

function getToken() {
  return localStorage.getItem('accessToken')
}

export const trpcClient = trpc.createClient({
  links: [
    httpBatchLink({
      url: '/trpc',
      headers() {
        const token = getToken()
        return token ? { Authorization: `Bearer ${token}` } : {}
      },
    }),
  ],
})
```

- [ ] **Step 2: 创建 Zustand auth store**

```typescript
import { create } from 'zustand'

interface User {
  id: string
  email: string
  username: string
  role: 'ADMIN' | 'AGENT' | 'USER'
  avatar?: string | null
  position?: string | null
  department?: string | null
}

interface AuthState {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  login: (user: User, accessToken: string, refreshToken: string) => void
  logout: () => void
  setTokens: (accessToken: string, refreshToken: string) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: localStorage.getItem('accessToken'),
  refreshToken: localStorage.getItem('refreshToken'),
  login: (user, accessToken, refreshToken) => {
    localStorage.setItem('accessToken', accessToken)
    localStorage.setItem('refreshToken', refreshToken)
    set({ user, accessToken, refreshToken })
  },
  logout: () => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    set({ user: null, accessToken: null, refreshToken: null })
  },
  setTokens: (accessToken, refreshToken) => {
    localStorage.setItem('accessToken', accessToken)
    localStorage.setItem('refreshToken', refreshToken)
    set({ accessToken, refreshToken })
  },
}))
```

- [ ] **Step 3: 创建 App.tsx (路由骨架)**

```tsx
import { Routes, Route, Navigate } from 'react-router-dom'
import { trpc } from './api/trpc'
import { useAuthStore } from './stores/auth'
import Layout from './components/Layout'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import TicketNewPage from './pages/TicketNewPage'
import TicketDetailPage from './pages/TicketDetailPage'
import AdminUsersPage from './pages/AdminUsersPage'

export default function App() {
  const user = useAuthStore((s) => s.user)

  if (!user) {
    return (
      <trpc.Provider client={trpcClient} queryClient={queryClient}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </trpc.Provider>
    )
  }

  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/tickets/new" element={<TicketNewPage />} />
          <Route path="/tickets/:id" element={<TicketDetailPage />} />
          {user.role === 'ADMIN' && <Route path="/admin/users" element={<AdminUsersPage />} />}
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
    </trpc.Provider>
  )
}
```

- [ ] **Step 4: Commit**

---

### Task 5.3: Layout 组件 (Sidebar + Header)

**Files:**
- Create: `apps/web/src/components/GlassPanel.tsx`
- Create: `apps/web/src/components/Sidebar.tsx`
- Create: `apps/web/src/components/Header.tsx`
- Create: `apps/web/src/components/Layout.tsx`

- [ ] **Step 1: 创建 GlassPanel.tsx** — 通用玻璃面板包装

```tsx
import { clsx } from 'clsx'

export default function GlassPanel({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={clsx('glass-panel', className)} {...props}>
      {children}
    </div>
  )
}
```

- [ ] **Step 2: 创建 Sidebar.tsx**

```tsx
import { NavLink } from 'react-router-dom'
import { LayoutDashboard, TicketCheck, UserRoundPlus, Users, Settings, Circle } from 'lucide-react'
import { useAuthStore } from '../stores/auth'
import Avatar from './Avatar'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: '仪表盘' },
  { to: '/tickets', icon: TicketCheck, label: '工单' },
  { to: '/tickets/new', icon: UserRoundPlus, label: '分配' },
  { to: '/admin/users', icon: Users, label: '团队', roles: ['ADMIN'] },
  { to: '/settings', icon: Settings, label: '设置' },
]

export default function Sidebar() {
  const user = useAuthStore((s) => s.user)

  return (
    <aside className="glass-sidebar w-60 h-screen flex flex-col p-4">
      <div className="flex items-center gap-3 mb-8 px-2">
        <Circle size={28} className="text-indigo-400" fill="url(#grad)" />
        <div>
          <div className="font-semibold text-white text-sm">FlowDesk</div>
          <div className="text-xs text-gray-500">工单管理系统</div>
        </div>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          if (item.roles && !item.roles.includes(user?.role || '')) return null
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                  isActive
                    ? 'bg-white/8 text-white border-l-2 border-indigo-400'
                    : 'text-gray-400 hover:text-white hover:bg-white/4'
                }`
              }
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="mt-auto pt-4 border-t border-white/6">
        <div className="flex items-center gap-3 px-2">
          <Avatar name={user?.username} src={user?.avatar} />
          <div>
            <div className="text-sm text-white">{user?.username}</div>
            <div className="text-xs text-gray-500">
              {user?.role === 'ADMIN' ? '系统管理员' : user?.role === 'AGENT' ? '处理人' : '用户'}
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}
```

- [ ] **Step 3: 创建 Header.tsx**

```tsx
import { Search, Bell, Plus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function Header() {
  const nav = useNavigate()

  return (
    <header className="h-16 flex items-center gap-4 px-6">
      <div className="relative flex-1 max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        <input
          className="glass-input w-full pl-10"
          placeholder="搜索工单编号、标题、请求人..."
        />
      </div>
      <button className="p-2 rounded-lg hover:bg-white/5 text-gray-400">
        <Bell size={20} />
      </button>
      <button
        onClick={() => nav('/tickets/new')}
        className="btn-primary flex items-center gap-2"
      >
        <Plus size={16} />
        <span>创建工单</span>
      </button>
    </header>
  )
}
```

- [ ] **Step 4: 创建 Layout.tsx**

```tsx
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'

export default function Layout() {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
```

- [ ] **Step 5: Commit**

---

### Task 5.4: 基础 UI 组件 (StatusBadge, PriorityDot, Avatar, StatusProgress, StatCard)

**Files:**
- Create: `apps/web/src/components/StatusBadge.tsx`
- Create: `apps/web/src/components/PriorityDot.tsx`
- Create: `apps/web/src/components/Avatar.tsx`
- Create: `apps/web/src/components/StatusProgress.tsx`
- Create: `apps/web/src/components/StatCard.tsx`

- [ ] **Step 1: 创建 StatusBadge.tsx**

```tsx
const labels: Record<string, string> = {
  PENDING: '待处理', IN_PROGRESS: '处理中', RESOLVED: '已解决', CLOSED: '已关闭',
}

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`status-badge status-${status.toLowerCase()}`}>
      {labels[status] || status}
    </span>
  )
}
```

- [ ] **Step 2: 创建 PriorityDot.tsx**

```tsx
const labels: Record<string, string> = { LOW: '低', MEDIUM: '中', HIGH: '高', CRITICAL: '紧急' }

export default function PriorityDot({ priority }: { priority: string }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <span className={`priority-dot priority-${priority.toLowerCase()}`} />
      <span style={{ fontSize: 13, color: '#c4cad4' }}>{labels[priority] || priority}</span>
    </span>
  )
}
```

- [ ] **Step 3: 创建 Avatar.tsx**

```tsx
export default function Avatar({ name, src, size = 32 }: { name?: string | null; src?: string | null; size?: number }) {
  if (src) {
    return <img src={src} alt={name || ''} className="avatar" style={{ width: size, height: size }} />
  }
  return (
    <div className="avatar" style={{ width: size, height: size, fontSize: size * 0.4 }}>
      {name?.charAt(0).toUpperCase() || '?'}
    </div>
  )
}
```

- [ ] **Step 4: 创建 StatusProgress.tsx**

```tsx
const steps = [
  { key: 'PENDING', label: '待处理' },
  { key: 'IN_PROGRESS', label: '处理中' },
  { key: 'RESOLVED', label: '已解决' },
  { key: 'CLOSED', label: '已关闭' },
]

export default function StatusProgress({ current }: { current: string }) {
  const idx = steps.findIndex((s) => s.key === current)

  return (
    <div className="status-steps my-6">
      {steps.map((step, i) => {
        let stateClass = 'step-future'
        if (i < idx) stateClass = 'step-completed'
        else if (i === idx) stateClass = 'step-current'

        return (
          <>
            <div key={step.key} className={stateClass} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <div className="step-node">{i < idx ? '✓' : i + 1}</div>
              <span style={{ fontSize: 11, color: i <= idx ? '#e4e7ee' : 'rgba(255,255,255,0.2)', whiteSpace: 'nowrap' }}>
                {step.label}
              </span>
            </div>
            {i < steps.length - 1 && <div className={`step-line ${i < idx ? 'step-completed' : i === idx ? 'step-current' : 'step-future'}`} />}
          </>
        )
      })}
    </div>
  )
}
```

- [ ] **Step 5: 创建 StatCard.tsx**

```tsx
export default function StatCard({ icon, label, value, change, up }: {
  icon: string; label: string; value: number; change: string; up?: boolean
}) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <div className="stat-value">{value}</div>
      <div className="text-xs text-gray-500">{label}</div>
      <div className={`stat-change ${up ? 'stat-up' : 'stat-down'}`}>{change}</div>
    </div>
  )
}
```

- [ ] **Step 6: Commit**

---

## Phase 6: 登录/注册页

### Task 6.1: LoginPage

**Files:**
- Create: `apps/web/src/pages/LoginPage.tsx`

**Deps:** Task 5.2

- [ ] **Step 1: 创建 LoginPage.tsx** — 双栏布局，左侧装饰，右侧表单

```tsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mail, Lock } from 'lucide-react'
import { trpc } from '../api/trpc'
import { useAuthStore } from '../stores/auth'

export default function LoginPage() {
  const [tab, setTab] = useState<'login' | 'register'>('login')
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'linear-gradient(135deg, #0a0e17, #111827)' }}>
      {/* 左侧抽象装饰 */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
        <div style={{ width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle at 30% 30%, rgba(107,109,252,0.15), transparent)', filter: 'blur(40px)' }} />
        <div style={{ position: 'absolute', width: 200, height: 140, borderRadius: 20, border: '2px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(10px)', transform: 'rotate(-15deg)' }} />
        <div style={{ position: 'absolute', width: 160, height: 100, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.05)', background: 'rgba(107,109,252,0.05)', backdropFilter: 'blur(10px)', top: '30%', right: '20%' }} />
      </div>

      {/* 右侧登录卡片 */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="glass-panel" style={{ width: 400, padding: 40 }}>
          <div style={{ display: 'flex', marginBottom: 32, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
            {['login', 'register'].map((t) => (
              <button
                key={t}
                onClick={() => setTab(t as any)}
                style={{
                  flex: 1, padding: '12px 0', background: 'none', border: 'none',
                  color: tab === t ? '#e4e7ee' : '#8b93a5', fontSize: 15, cursor: 'pointer',
                  borderBottom: tab === t ? '2px solid #6b6dfc' : '2px solid transparent',
                  transition: 'all 0.2s',
                }}
              >
                {t === 'login' ? '登录' : '注册'}
              </button>
            ))}
          </div>

          {tab === 'login' ? <LoginForm /> : <RegisterForm onSuccess={() => setTab('login')} />}
        </div>
      </div>
    </div>
  )
}

function LoginForm() {
  const nav = useNavigate()
  const login = useAuthStore((s) => s.login)
  const mutation = trpc.auth.login.useMutation({
    onSuccess: (data) => {
      login(data.user, data.accessToken, data.refreshToken)
      nav('/dashboard')
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const fd = new FormData(e.target as HTMLFormElement)
    mutation.mutate({ email: fd.get('email') as string, password: fd.get('password') as string })
  }

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ marginBottom: 16 }}>
        <label style={{ fontSize: 13, color: '#8b93a5', marginBottom: 6, display: 'block' }}>邮箱</label>
        <input name="email" type="email" className="glass-input" style={{ width: '100%' }} required />
      </div>
      <div style={{ marginBottom: 16 }}>
        <label style={{ fontSize: 13, color: '#8b93a5', marginBottom: 6, display: 'block' }}>密码</label>
        <input name="password" type="password" className="glass-input" style={{ width: '100%' }} required />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <label style={{ fontSize: 13, color: '#8b93a5', display: 'flex', alignItems: 'center', gap: 6 }}>
          <input type="checkbox" /> 记住我
        </label>
        <a href="#" style={{ fontSize: 13, color: '#6b6dfc' }}>忘记密码？</a>
      </div>
      <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={mutation.isPending}>
        {mutation.isPending ? '登录中...' : '登录'}
      </button>
      {mutation.error && <p style={{ color: '#ef4444', fontSize: 13, marginTop: 12 }}>{mutation.error.message}</p>}
      <div style={{ textAlign: 'center', marginTop: 20 }}>
        <span style={{ fontSize: 13, color: '#8b93a5' }}>还没有账号？</span>
        <a href="#" style={{ fontSize: 13, color: '#6b6dfc', marginLeft: 4 }}>立即注册</a>
      </div>
    </form>
  )
}

function RegisterForm({ onSuccess }: { onSuccess: () => void }) {
  const mutation = trpc.auth.register.useMutation({ onSuccess })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const fd = new FormData(e.target as HTMLFormElement)
    mutation.mutate({
      email: fd.get('email') as string,
      username: fd.get('username') as string,
      password: fd.get('password') as string,
    })
  }

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ marginBottom: 16 }}>
        <label style={{ fontSize: 13, color: '#8b93a5', marginBottom: 6, display: 'block' }}>邮箱</label>
        <input name="email" type="email" className="glass-input" style={{ width: '100%' }} required />
      </div>
      <div style={{ marginBottom: 16 }}>
        <label style={{ fontSize: 13, color: '#8b93a5', marginBottom: 6, display: 'block' }}>用户名</label>
        <input name="username" className="glass-input" style={{ width: '100%' }} required minLength={2} />
      </div>
      <div style={{ marginBottom: 20 }}>
        <label style={{ fontSize: 13, color: '#8b93a5', marginBottom: 6, display: 'block' }}>密码</label>
        <input name="password" type="password" className="glass-input" style={{ width: '100%' }} required minLength={6} />
      </div>
      <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={mutation.isPending}>
        {mutation.isPending ? '注册中...' : '注册'}
      </button>
      {mutation.error && <p style={{ color: '#ef4444', fontSize: 13, marginTop: 12 }}>{mutation.error.message}</p>}
      <div style={{ textAlign: 'center', marginTop: 20 }}>
        <span style={{ fontSize: 13, color: '#8b93a5' }}>已有账号？</span>
        <a href="#" style={{ fontSize: 13, color: '#6b6dfc', marginLeft: 4 }}>立即登录</a>
      </div>
    </form>
  )
}
```

- [ ] **Step 2: Commit**

---

## Phase 7: 仪表盘页

### Task 7.1: DashboardPage (TicketTable + FilterBar + StatCards)

**Files:**
- Create: `apps/web/src/components/TicketTable.tsx`
- Create: `apps/web/src/components/FilterBar.tsx`
- Create: `apps/web/src/pages/DashboardPage.tsx`

**Deps:** Task 5.3, 5.4

- [ ] **Step 1: 创建 TicketTable.tsx**

```tsx
import { useNavigate } from 'react-router-dom'
import StatusBadge from './StatusBadge'
import PriorityDot from './PriorityDot'
import Avatar from './Avatar'

interface Ticket {
  id: string
  title: string
  status: string
  priority: string
  creator?: { username: string; avatar?: string | null } | null
  assignee?: { username: string; avatar?: string | null } | null
  createdAt: string
  ticketNumber?: string
}

export default function TicketTable({ tickets }: { tickets: Ticket[] }) {
  const nav = useNavigate()

  return (
    <table className="glass-table">
      <thead>
        <tr>
          <th>工单编号</th>
          <th>标题</th>
          <th>状态</th>
          <th>优先级</th>
          <th>请求人</th>
          <th>分配人</th>
          <th>创建时间</th>
        </tr>
      </thead>
      <tbody>
        {tickets.map((t) => (
          <tr key={t.id} onClick={() => nav(`/tickets/${t.id}`)} style={{ cursor: 'pointer' }}>
            <td style={{ fontFamily: 'monospace', fontSize: 13, color: '#6b6dfc' }}>
              WO-{t.id.slice(-4)}
            </td>
            <td>{t.title}</td>
            <td><StatusBadge status={t.status} /></td>
            <td><PriorityDot priority={t.priority} /></td>
            <td>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Avatar name={t.creator?.username} src={t.creator?.avatar} size={24} />
                <span>{t.creator?.username}</span>
              </div>
            </td>
            <td>
              {t.assignee ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Avatar name={t.assignee.username} src={t.assignee.avatar} size={24} />
                  <span>{t.assignee.username}</span>
                </div>
              ) : (
                <span style={{ color: '#8b93a5' }}>未分配</span>
              )}
            </td>
            <td style={{ fontSize: 13, color: '#8b93a5' }}>
              {new Date(t.createdAt).toLocaleDateString('zh-CN')}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
```

- [ ] **Step 2: 创建 FilterBar.tsx**

```tsx
import { Search, X } from 'lucide-react'

interface Filters {
  status: string
  priority: string
  search: string
}

export default function FilterBar({ filters, onChange }: {
  filters: Filters
  onChange: (f: Filters) => void
}) {
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 20, flexWrap: 'wrap' }}>
      <select className="glass-input" value={filters.status} onChange={(e) => onChange({ ...filters, status: e.target.value })}>
        <option value="">状态</option>
        <option value="PENDING">待处理</option>
        <option value="IN_PROGRESS">处理中</option>
        <option value="RESOLVED">已解决</option>
        <option value="CLOSED">已关闭</option>
      </select>
      <select className="glass-input" value={filters.priority} onChange={(e) => onChange({ ...filters, priority: e.target.value })}>
        <option value="">优先级</option>
        <option value="LOW">低</option>
        <option value="MEDIUM">中</option>
        <option value="HIGH">高</option>
        <option value="CRITICAL">紧急</option>
      </select>
      <button className="btn-secondary" onClick={() => onChange({ status: '', priority: '', search: '' })} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <X size={14} /> 重置
      </button>
      <div style={{ flex: 1, maxWidth: 300, marginLeft: 'auto', position: 'relative' }}>
        <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#8b93a5' }} />
        <input className="glass-input" style={{ width: '100%', paddingLeft: 36 }} placeholder="搜索工单..."
          value={filters.search} onChange={(e) => onChange({ ...filters, search: e.target.value })} />
      </div>
    </div>
  )
}
```

- [ ] **Step 3: 创建 DashboardPage.tsx**

```tsx
import { useState } from 'react'
import { trpc } from '../api/trpc'
import StatCard from '../components/StatCard'
import FilterBar from '../components/FilterBar'
import TicketTable from '../components/TicketTable'
import GlassPanel from '../components/GlassPanel'

export default function DashboardPage() {
  const [filters, setFilters] = useState({ status: '', priority: '', search: '' })
  const [page, setPage] = useState(1)

  const { data: stats } = trpc.ticket.stats.useQuery()
  const { data: list, isLoading } = trpc.ticket.list.useQuery({
    status: filters.status as any || undefined,
    priority: filters.priority as any || undefined,
    search: filters.search || undefined,
    page,
    pageSize: 20,
  })

  return (
    <div>
      {/* 统计卡片 */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
        <StatCard icon="📋" label="今日新增" value={stats?.todayNew || 0} change="较昨日 +12%" up />
        <StatCard icon="⏳" label="待处理" value={stats?.pending || 0} change="较昨日 +8%" up />
        <StatCard icon="🔄" label="处理中" value={stats?.inProgress || 0} change="较昨日 -5%" />
        <StatCard icon="✅" label="已关闭" value={stats?.closed || 0} change="较昨日 +15%" up />
      </div>

      {/* 表格面板 */}
      <GlassPanel>
        <FilterBar filters={filters} onChange={setFilters} />
        {isLoading ? (
          <div>
            {[1,2,3,4,5].map((i) => <div key={i} className="skeleton" style={{ height: 48, marginBottom: 8 }} />)}
          </div>
        ) : (
          <>
            <TicketTable tickets={list?.items || []} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
              <span style={{ fontSize: 13, color: '#8b93a5' }}>共 {list?.total || 0} 条</span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn-secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>上一页</button>
                <button className="btn-secondary" disabled={(page * 20) >= (list?.total || 0)} onClick={() => setPage(page + 1)}>下一页</button>
              </div>
            </div>
          </>
        )}
      </GlassPanel>
    </div>
  )
}
```

- [ ] **Step 4: Commit**

---

## Phase 8: 创建工单页

### Task 8.1: TicketNewPage (AttachmentDropzone + 分配建议面板 + 表单)

**Files:**
- Create: `apps/web/src/components/AttachmentDropzone.tsx`
- Create: `apps/web/src/pages/TicketNewPage.tsx`

- [ ] **Step 1: 创建 AttachmentDropzone.tsx**

```tsx
import { Upload } from 'lucide-react'
import { useCallback, useState } from 'react'

export default function AttachmentDropzone({ onFiles }: { onFiles: (files: File[]) => void }) {
  const [active, setActive] = useState(false)

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setActive(false)
    onFiles(Array.from(e.dataTransfer.files))
  }, [onFiles])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) onFiles(Array.from(e.target.files))
  }

  return (
    <div
      className={`dropzone ${active ? 'active' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setActive(true) }}
      onDragLeave={() => setActive(false)}
      onDrop={handleDrop}
      onClick={() => document.getElementById('fileInput')?.click()}
    >
      <Upload size={32} color="rgba(255,255,255,0.3)" />
      <p style={{ color: '#c4cad4', fontSize: 14, marginTop: 8 }}>拖拽文件到此处，或点击上传</p>
      <p style={{ color: '#8b93a5', fontSize: 12, marginTop: 4 }}>支持 jpg / png / pdf / docx / xlsx，单个文件不超过 20MB</p>
      <input id="fileInput" type="file" multiple hidden onChange={handleChange} />
    </div>
  )
}
```

- [ ] **Step 2: 创建 TicketNewPage.tsx** — 三栏布局

```tsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { trpc } from '../api/trpc'
import GlassPanel from '../components/GlassPanel'
import AttachmentDropzone from '../components/AttachmentDropzone'
import Avatar from '../components/Avatar'

export default function TicketNewPage() {
  const nav = useNavigate()
  const utils = trpc.useUtils()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const [priority, setPriority] = useState('MEDIUM')
  const [dueDate, setDueDate] = useState('')
  const [files, setFiles] = useState<File[]>([])

  const { data: assignees } = trpc.ticket.suggestAssignees.useQuery()
  const createMutation = trpc.ticket.create.useMutation({
    onSuccess: (ticket) => {
      // TODO: upload files after ticket creation
      utils.ticket.list.invalidate()
      nav(`/tickets/${ticket.id}`)
    },
  })

  const handleSubmit = () => {
    createMutation.mutate({ title, description, category: category || undefined, priority: priority as any, dueDate: dueDate || undefined })
  }

  return (
    <div style={{ display: 'flex', gap: 24 }}>
      {/* 主表单 */}
      <div style={{ flex: 2 }}>
        <GlassPanel style={{ padding: 32 }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 4 }}>创建工单</h2>
          <p style={{ color: '#8b93a5', fontSize: 14, marginBottom: 24 }}>请填写工单信息并分配处理人</p>

          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 13, color: '#8b93a5', display: 'block', marginBottom: 6 }}>标题</label>
            <input className="glass-input" style={{ width: '100%' }} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="工单标题" />
          </div>

          <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: 13, color: '#8b93a5', display: 'block', marginBottom: 6 }}>分类</label>
              <select className="glass-input" style={{ width: '100%' }} value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">选择分类</option>
                {['设备故障', '网络问题', '软件问题', '账号权限', '其他'].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: 13, color: '#8b93a5', display: 'block', marginBottom: 6 }}>优先级</label>
              <select className="glass-input" style={{ width: '100%' }} value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="LOW">低</option>
                <option value="MEDIUM">中</option>
                <option value="HIGH">高</option>
                <option value="CRITICAL">紧急</option>
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: 13, color: '#8b93a5', display: 'block', marginBottom: 6 }}>截止时间</label>
              <input type="date" className="glass-input" style={{ width: '100%' }} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ fontSize: 13, color: '#8b93a5', display: 'block', marginBottom: 6 }}>描述</label>
            <textarea className="glass-input" style={{ width: '100%', minHeight: 160, resize: 'vertical' }} value={description}
              onChange={(e) => setDescription(e.target.value)} maxLength={2000} placeholder="请描述问题详情..." />
            <div style={{ textAlign: 'right', fontSize: 12, color: '#8b93a5', marginTop: 4 }}>{description.length} / 2000</div>
          </div>

          <AttachmentDropzone onFiles={setFiles} />
          {files.length > 0 && (
            <div style={{ marginTop: 12 }}>
              {files.map((f, i) => <div key={i} style={{ fontSize: 13, color: '#c4cad4' }}>📎 {f.name} ({(f.size / 1024).toFixed(1)}KB)</div>)}
            </div>
          )}
        </GlassPanel>

        <div style={{ display: 'flex', gap: 12, marginTop: 20, justifyContent: 'flex-end' }}>
          <button className="btn-secondary" onClick={() => nav(-1)}>取消</button>
          <button className="btn-primary" onClick={handleSubmit} disabled={createMutation.isPending}>
            {createMutation.isPending ? '提交中...' : '提交工单'}
          </button>
        </div>
      </div>

      {/* 右侧分配建议 */}
      <div style={{ flex: 1 }}>
        <GlassPanel style={{ padding: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>推荐分配</h3>
          {assignees?.slice(0, 3).map((a) => (
            <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, padding: 10, borderRadius: 10, background: 'rgba(255,255,255,0.02)' }}>
              <Avatar name={a.username} src={a.avatar} size={36} />
              <div>
                <div style={{ fontSize: 14, color: '#e4e7ee' }}>{a.username}</div>
                <div style={{ fontSize: 12, color: '#8b93a5' }}>{a.position || '工程师'} · {a.department || '技术部'}</div>
              </div>
            </div>
          ))}

          <div style={{ marginTop: 20, padding: 16, borderRadius: 10, background: 'rgba(255,255,255,0.02)' }}>
            <h4 style={{ fontSize: 13, color: '#8b93a5', marginBottom: 8 }}>SLA 信息</h4>
            <div style={{ fontSize: 13, color: '#c4cad4', display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span>响应时间</span> <span style={{ color: '#e4e7ee' }}>2 小时内</span>
            </div>
            <div style={{ fontSize: 13, color: '#c4cad4', display: 'flex', justifyContent: 'space-between' }}>
              <span>解决时间</span> <span style={{ color: '#e4e7ee' }}>8 小时内</span>
            </div>
          </div>
        </GlassPanel>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Commit**

---

## Phase 9: 工单详情页

### Task 9.1: TicketDetailPage (CommentSection + 工单详情 + 右侧信息栏)

**Files:**
- Create: `apps/web/src/components/CommentSection.tsx`
- Create: `apps/web/src/pages/TicketDetailPage.tsx`

- [ ] **Step 1: 创建 CommentSection.tsx**

```tsx
import { useState } from 'react'
import { trpc } from '../api/trpc'
import Avatar from './Avatar'
import StatusBadge from './StatusBadge'

export default function CommentSection({ ticketId }: { ticketId: string }) {
  const [content, setContent] = useState('')
  const utils = trpc.useUtils()
  const { data: comments } = trpc.comment.list.useQuery({ ticketId })
  const createMutation = trpc.comment.create.useMutation({
    onSuccess: () => {
      setContent('')
      utils.comment.list.invalidate({ ticketId })
    },
  })

  const handleSend = () => {
    if (!content.trim()) return
    createMutation.mutate({ ticketId, content })
  }

  return (
    <div style={{ marginTop: 24 }}>
      <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>评论</h3>

      <div className="glass-panel" style={{ padding: 16, marginBottom: 16 }}>
        <textarea className="glass-input" style={{ width: '100%', minHeight: 60, resize: 'none' }}
          value={content} onChange={(e) => setContent(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }}
          placeholder="添加评论（按 Enter 发送，Shift + Enter 换行）" />
        <div style={{ textAlign: 'right', marginTop: 8 }}>
          <button className="btn-primary" onClick={handleSend} disabled={createMutation.isPending}>发送</button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {comments?.map((c) => (
          <div key={c.id} className="glass-panel" style={{ padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <Avatar name={c.author.username} src={c.author.avatar} size={28} />
              <span style={{ fontSize: 14, fontWeight: 500, color: '#e4e7ee' }}>{c.author.username}</span>
              <span style={{ fontSize: 12, color: '#8b93a5' }}>{new Date(c.createdAt).toLocaleString('zh-CN')}</span>
            </div>
            <p style={{ fontSize: 14, color: '#c4cad4', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{c.content}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: 创建 TicketDetailPage.tsx** — 三栏

```tsx
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, MoreVertical, Download } from 'lucide-react'
import { trpc } from '../api/trpc'
import GlassPanel from '../components/GlassPanel'
import StatusBadge from '../components/StatusBadge'
import PriorityDot from '../components/PriorityDot'
import StatusProgress from '../components/StatusProgress'
import Avatar from '../components/Avatar'
import CommentSection from '../components/CommentSection'

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>()
  const nav = useNavigate()
  const utils = trpc.useUtils()
  const { data: ticket, isLoading } = trpc.ticket.byId.useQuery({ id: id! })
  const updateMutation = trpc.ticket.update.useMutation({
    onSuccess: () => utils.ticket.byId.invalidate({ id: id! }),
  })

  if (isLoading) return <div className="glass-panel" style={{ padding: 40 }}><div className="skeleton" style={{ height: 300 }} /></div>

  if (!ticket) return <div className="glass-panel" style={{ padding: 40, textAlign: 'center', color: '#8b93a5' }}>工单不存在</div>

  const isAssignee = ticket.assigneeId === utils.trpc.??? // Will use auth store
  // Simplified: assume user from auth store

  return (
    <div style={{ display: 'flex', gap: 24 }}>
      <div style={{ flex: 2 }}>
        {/* 顶部 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <button onClick={() => nav(-1)} style={{ background: 'none', border: 'none', color: '#8b93a5', cursor: 'pointer' }}>
            <ArrowLeft size={20} />
          </button>
          <h1 style={{ fontSize: 18, fontWeight: 600, flex: 1 }}>
            <span style={{ fontFamily: 'monospace', color: '#6b6dfc', fontSize: 14 }}>WO-{ticket.id.slice(-4)}</span>
            {' '}{ticket.title}
          </h1>
          <StatusBadge status={ticket.status} />
          <button style={{ background: 'none', border: 'none', color: '#8b93a5', cursor: 'pointer' }}>
            <MoreVertical size={18} />
          </button>
        </div>

        {/* 元信息 */}
        <div style={{ display: 'flex', gap: 24, fontSize: 13, color: '#8b93a5', marginBottom: 16 }}>
          <span>创建人：{ticket.creator?.username}</span>
          <span>创建时间：{new Date(ticket.createdAt).toLocaleString('zh-CN')}</span>
          <span>分类：{ticket.category}</span>
          <span>优先级：<PriorityDot priority={ticket.priority} /></span>
        </div>

        {/* 状态进度条 */}
        <StatusProgress current={ticket.status} />

        {/* 问题描述 */}
        <GlassPanel style={{ padding: 20, marginBottom: 16 }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, color: '#8b93a5', marginBottom: 8 }}>问题描述</h3>
          <p style={{ fontSize: 14, color: '#c4cad4', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{ticket.description}</p>
        </GlassPanel>

        {/* 附件 */}
        {ticket.attachments && ticket.attachments.length > 0 && (
          <GlassPanel style={{ padding: 20, marginBottom: 16 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: '#8b93a5', marginBottom: 12 }}>附件</h3>
            {ticket.attachments.map((a) => (
              <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <span style={{ fontSize: 20 }}>{a.mimetype.startsWith('image') ? '🖼' : '📄'}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, color: '#c4cad4' }}>{a.filename}</div>
                  <div style={{ fontSize: 12, color: '#8b93a5' }}>{(a.size / 1024).toFixed(1)} KB</div>
                </div>
                <a href={a.path} download style={{ color: '#6b6dfc' }}><Download size={16} /></a>
              </div>
            ))}
          </GlassPanel>
        )}

        {/* 评论 */}
        <CommentSection ticketId={ticket.id} />
      </div>

      {/* 右侧信息栏 */}
      <div style={{ flex: 1 }}>
        <GlassPanel style={{ padding: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>工单信息</h3>

          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 12, color: '#8b93a5', marginBottom: 4 }}>分配人</div>
            {ticket.assignee ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Avatar name={ticket.assignee.username} src={ticket.assignee.avatar} size={28} />
                <span style={{ fontSize: 14, color: '#e4e7ee' }}>{ticket.assignee.username}</span>
              </div>
            ) : (
              <span style={{ fontSize: 14, color: '#8b93a5' }}>未分配</span>
            )}
          </div>

          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 12, color: '#8b93a5', marginBottom: 4 }}>截止时间</div>
            <div style={{ fontSize: 14, color: '#e4e7ee' }}>{ticket.dueDate ? new Date(ticket.dueDate).toLocaleDateString('zh-CN') : '未设定'}</div>
          </div>

          <div style={{ marginBottom: 16, padding: 12, borderRadius: 10, background: 'rgba(255,255,255,0.02)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
              <span style={{ color: '#8b93a5' }}>响应 SLA</span><span style={{ color: '#e4e7ee' }}>2 小时</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span style={{ color: '#8b93a5' }}>解决 SLA</span><span style={{ color: '#e4e7ee' }}>8 小时</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button className="btn-primary" style={{ width: '100%' }}
              onClick={() => updateMutation.mutate({
                id: ticket.id,
                status: ticket.status === 'PENDING' ? 'IN_PROGRESS' : ticket.status === 'IN_PROGRESS' ? 'RESOLVED' : undefined,
              })}>
              更新状态
            </button>
            <button className="btn-secondary" style={{ width: '100%' }}>指派工单</button>
            <button className="btn-danger" style={{ width: '100%' }}
              onClick={() => updateMutation.mutate({ id: ticket.id, status: 'CLOSED' })}>
              关闭工单
            </button>
          </div>
        </GlassPanel>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

---

## Phase 10: 管理员用户管理页

### Task 10.1: AdminUsersPage

**Files:**
- Create: `apps/web/src/pages/AdminUsersPage.tsx`

- [ ] **Step 1: 创建 AdminUsersPage.tsx**

```tsx
import { trpc } from '../api/trpc'
import GlassPanel from '../components/GlassPanel'
import Avatar from '../components/Avatar'

export default function AdminUsersPage() {
  const utils = trpc.useUtils()
  const { data: users, isLoading } = trpc.user.list.useQuery()
  const updateRole = trpc.user.updateRole.useMutation({
    onSuccess: () => utils.user.list.invalidate(),
  })

  return (
    <GlassPanel style={{ padding: 24 }}>
      <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>用户管理</h2>
      {isLoading ? (
        <div>{[1,2,3,4,5].map((i) => <div key={i} className="skeleton" style={{ height: 48, marginBottom: 8 }} />)}</div>
      ) : (
        <table className="glass-table">
          <thead>
            <tr>
              <th>用户</th>
              <th>邮箱</th>
              <th>角色</th>
              <th>岗位/部门</th>
              <th>注册时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {users?.map((u) => (
              <tr key={u.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Avatar name={u.username} src={u.avatar} size={28} />
                    <span>{u.username}</span>
                  </div>
                </td>
                <td>{u.email}</td>
                <td>
                  <span style={{
                    fontSize: 12, padding: '3px 10px', borderRadius: 999, fontWeight: 500,
                    background: u.role === 'ADMIN' ? 'rgba(107,109,252,0.15)' : u.role === 'AGENT' ? 'rgba(34,197,94,0.15)' : 'rgba(139,150,170,0.15)',
                    color: u.role === 'ADMIN' ? '#6b6dfc' : u.role === 'AGENT' ? '#22c55e' : '#8b96aa',
                  }}>
                    {u.role === 'ADMIN' ? '管理员' : u.role === 'AGENT' ? '处理人' : '用户'}
                  </span>
                </td>
                <td style={{ fontSize: 13, color: '#8b93a5' }}>{u.position || '-'} / {u.department || '-'}</td>
                <td style={{ fontSize: 13, color: '#8b93a5' }}>{new Date(u.createdAt).toLocaleDateString('zh-CN')}</td>
                <td>
                  <select className="glass-input" value={u.role}
                    onChange={(e) => updateRole.mutate({ userId: u.id, role: e.target.value as any })}
                    style={{ fontSize: 12, padding: '4px 8px' }}>
                    <option value="USER">用户</option>
                    <option value="AGENT">处理人</option>
                    <option value="ADMIN">管理员</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </GlassPanel>
  )
}
```

- [ ] **Step 2: Commit**

---

## Phase 11: 集成验证 & Docker

### Task 11.1: 后端上传文件服务 + CORS 完善

- [ ] **Step 1: 在 app.ts 中添加静态文件服务**

```typescript
import { serveStatic } from 'hono/serve-static'  // or similar
// Serve /uploads/* from local uploads directory
```

- [ ] **Step 2: 测试全流程** — 启动 PostgreSQL → 启动后端 → 启动前端 → 注册登录 → 创建工单 → 状态流转 → 评论

- [ ] **Step 3: Commit**

---

### Task 11.2: Docker Compose 整合

- [ ] **Step 1: 创建 apps/server/Dockerfile**

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install
COPY . .
RUN pnpm db:generate && pnpm build
EXPOSE 3000
CMD ["pnpm", "dev"]
```

- [ ] **Step 2: 创建 apps/web/Dockerfile**

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install
COPY . .
EXPOSE 5173
CMD ["pnpm", "dev"]
```

- [ ] **Step 3: 更新根 docker-compose.yml** 添加 server 和 web 服务

- [ ] **Step 4: 测试 `docker compose up`**

- [ ] **Step 5: Commit**

---

## 依赖关系图

```
Phase 0 (基础) → Phase 1 (Prisma) → Phase 2 (Auth) → Phase 3 (Ticket)
                                                      ↓
                                                Phase 4 (Comment/Attachment/User)
                                                      ↓
                              Phase 5 (前端基础: CSS/trpc/Store/Layout/Components)
                                                      ↓
                    ┌─────────────┬─────────────┬─────────────┐
                    ↓             ↓             ↓             ↓
              Phase 6       Phase 7       Phase 8       Phase 9
              (Login)    (Dashboard)   (Create)     (Detail)
                                                        ↓
                                                  Phase 10 (Admin)
                                                        ↓
                                                  Phase 11 (Docker/验证)
```

## 验收检查清单

- [ ] `docker compose up` 一键启动（PostgreSQL + 后端 + 前端）
- [ ] 注册新用户 → 登录 → 跳转仪表盘
- [ ] 仪表盘显示 4 张统计卡片 + 工单表格
- [ ] 筛选器（状态/优先级/搜索）正常工作
- [ ] 创建工单（标题 + 分类 + 优先级 + 截止日期 + 描述 + 附件）
- [ ] 工单详情页显示：元信息 + 状态步骤条 + 描述 + 附件 + 评论
- [ ] 状态流转：PENDING → IN_PROGRESS → RESOLVED → CLOSED
- [ ] USER 只能看自己的工单，AGENT/ADMIN 能看全部
- [ ] ADMIN 可分配工单、管理用户角色
- [ ] 深色玻璃风格所有页面生效
- [ ] 空态/加载态/错误态均已处理
