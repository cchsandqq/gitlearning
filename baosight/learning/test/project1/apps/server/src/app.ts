import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { fetchRequestHandler } from '@trpc/server/adapters/fetch'
import { appRouter } from './router/index'
import { createContext } from './context'
import { authenticate } from './middleware/auth'

const app = new Hono()

app.use('/*', cors({ origin: 'http://localhost:5173', credentials: true }))

app.use('/trpc/*', async (c) => {
  const authHeader = c.req.header('authorization')
  const ctx = await createContext()
  if (authHeader) {
    try {
      ctx.user = authenticate(authHeader)
    } catch {}
  }

  return fetchRequestHandler({
    endpoint: '/trpc',
    req: c.req.raw,
    router: appRouter,
    createContext: () => ctx,
  })
})

export default app
