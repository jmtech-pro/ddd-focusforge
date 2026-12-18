import { createSession, errorJson, hashPassword, iterations, json, normalizeEmail, passwordProblem, publicUser, randomToken, rateLimited, sameOriginJson, validEmail, type Env } from '../_lib/auth'

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const bad = sameOriginJson(request)
  if (bad) return errorJson(bad)
  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown'
  if (await rateLimited(env, `signup:${ip}`, 10, 60 * 60_000)) return errorJson('Too many sign-ups from here. Try again later.', 429)

  const body = await request.json<Record<string, unknown>>().catch(() => ({} as Record<string, unknown>))
  const email = normalizeEmail(body.email)
  if (!validEmail(email)) return errorJson('Enter a valid email address.')
  const pwErr = passwordProblem(body.password)
  if (pwErr) return errorJson(pwErr)
  if (body.isAdult !== true) return errorJson('Accounts are for grown-ups 18 or older.')
  const role = ['parent', 'teacher', 'other'].includes(String(body.role)) ? String(body.role) : 'parent'

  const exists = await env.DB.prepare('SELECT 1 FROM users WHERE email = ?').bind(email).first()
  if (exists) return errorJson('An account with that email already exists. Try logging in.', 409)

  const id = crypto.randomUUID()
  const salt = randomToken(16)
  const iter = iterations(env)
  const hash = await hashPassword(body.password as string, salt, iter)
  const now = Date.now()
  await env.DB.prepare(
    `INSERT INTO users (id, email, pw_hash, pw_salt, pw_iter, role, email_updates, unsub_token, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).bind(id, email, hash, salt, iter, role, body.emailUpdates === true ? 1 : 0, randomToken(24), now, now).run()

  const cookie = await createSession(env, id)
  const user = { id, email, role, email_updates: body.emailUpdates === true ? 1 : 0, unsub_token: '', created_at: now }
  return json({ user: publicUser(env, user) }, 201, { 'Set-Cookie': cookie })
}
