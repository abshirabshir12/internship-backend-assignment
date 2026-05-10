import { Hono } from 'hono'
import { auth } from './auth'

const app = new Hono()

app.on(['GET', 'POST'], '/api/auth/**', (c) => {
  return auth.handler(c.req.raw)
})

export default {
  port: 3000,
  fetch: app.fetch,
}