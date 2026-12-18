import { createSession, errorJson, hashPassword, json, normalizeEmail, publicUser, rateLimited, sameOriginJson, timingSafeEqual, type Env, type User } from '../_lib/auth'

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const bad = sameOriginJson(request)
  if (bad) return errorJson(bad)
  const body = await request.json<Record<string, unknown>>().catch(() => ({} as Record<string, unknown>))
  const email = normalizeEmail(body.email)
  const password = typeof body.password === 'string' ? body.password : ''
  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown'

  if (await rateLimited(env, `login:${email}`, 8, 15 * 60_000) || await rateLimited(env, `login-ip:${ip}`, 30, 15 * 60_000)) {
    return errorJson('Too many tries. Wait 15 minutes and try again.', 429)
  }

  const row = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email)
    .first<User & { pw_hash: string; pw_salt: string; pw_iter: number }>()
  // Same work and same message whether or not the account exists.
  const hash = await hashPassword(password, row?.pw_salt ?? 'no-such-user', row?.pw_iter ?? 100_000)
  if (!row || !timingSafeEqual(hash, row.pw_hash)) return errorJson('Email or password is not right.', 401)

  const cookie = await createSession(env, row.id)
  return json({ user: publicUser(env, row) }, 200, { 'Set-Cookie': cookie })
}
