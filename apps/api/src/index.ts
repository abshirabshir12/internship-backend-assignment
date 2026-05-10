import { Hono } from 'hono'
import type { Context } from 'hono'
import db from '@buyanyautopart/api-db'
import { project, projectMember, task } from '../../../packages/api-db/src/schema'
import { eq } from 'drizzle-orm'

type Variables = {
  userId: string
}

const AUTH_SERVER = 'http://localhost:3000'

async function requireAuth(c: Context<{ Variables: Variables }>, next: any) {
  const header = c.req.header('Authorization')
  if (!header?.startsWith('Bearer ')) {
    return c.json({ error: 'You must be logged in' }, 401)
  }
  const token = header.split(' ')[1]
  const res = await fetch(`${AUTH_SERVER}/api/auth/get-session`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
  if (!res.ok) return c.json({ error: 'Invalid or expired token' }, 401)
  const session = await res.json()
  if (!session?.user) return c.json({ error: 'Invalid or expired token' }, 401)
  c.set('userId', session.user.id)
  await next()
}

const app = new Hono<{ Variables: Variables }>()

app.get('/', (c) => c.json({ status: 'API is running' }))

app.get('/projects', requireAuth, async (c) => {
  const userId = c.get('userId')
  const memberships = await db.query.projectMember.findMany({
    where: eq(projectMember.userId, userId),
    with: { project: true },
  })
  return c.json(memberships.map((m: any) => m.project))
})

app.post('/projects', requireAuth, async (c) => {
  const userId = c.get('userId')
  const body = await c.req.json()
  if (!body.name) return c.json({ error: 'name is required' }, 400)
  const id = crypto.randomUUID()
  await db.insert(project).values({
    id, name: body.name,
    description: body.description ?? null,
    ownerId: userId,
  })
  await db.insert(projectMember).values({
    id: crypto.randomUUID(), projectId: id,
    userId, role: 'owner',
  })
  return c.json({ id }, 201)
})

app.get('/projects/:id/tasks', requireAuth, async (c) => {
  const tasks = await db.query.task.findMany({
    where: eq(task.projectId, c.req.param('id')),
  })
  return c.json(tasks)
})

app.post('/projects/:id/tasks', requireAuth, async (c) => {
  const userId = c.get('userId')
  const body = await c.req.json()
  if (!body.title) return c.json({ error: 'title is required' }, 400)
  const id = crypto.randomUUID()
  await db.insert(task).values({
    id, projectId: c.req.param('id'),
    title: body.title,
    description: body.description ?? null,
    status: body.status ?? 'todo',
    assigneeId: body.assigneeId ?? null,
    createdById: userId,
  })
  return c.json({ id }, 201)
})

export default {
  port: 3001,
  fetch: app.fetch,
}