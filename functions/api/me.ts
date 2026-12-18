import { currentUser, errorJson, json, publicUser, sameOriginJson, sessionCookie, type Env } from '../_lib/auth'

// GET: who is logged in. PATCH: change email preferences. DELETE: delete the account and everything tied to it.
export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const s = await currentUser(env, request)
  return json({ user: s ? publicUser(env, s.user) : null })
}

export const onRequestPatch: PagesFunction<Env> = async ({ request, env }) => {
  const bad = sameOriginJson(request)
  if (bad) return errorJson(bad)
  const s = await currentUser(env, request)
  if (!s) return errorJson('Please log in.', 401)
  const body = await request.json<Record<string, unknown>>().catch(() => ({} as Record<string, unknown>))
  if (typeof body.emailUpdates === 'boolean') {
    await env.DB.prepare('UPDATE users SET email_updates = ?, updated_at = ? WHERE id = ?').bind(body.emailUpdates ? 1 : 0, Date.now(), s.user.id).run()
    s.user.email_updates = body.emailUpdates ? 1 : 0
  }
  return json({ user: publicUser(env, s.user) })
}

export const onRequestDelete: PagesFunction<Env> = async ({ request, env }) => {
  const bad = sameOriginJson(request)
  if (bad) return errorJson(bad)
  const s = await currentUser(env, request)
  if (!s) return errorJson('Please log in.', 401)
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(s.user.id),
    env.DB.prepare('DELETE FROM users WHERE id = ?').bind(s.user.id),
  ])
  return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie('', 0) })
}
