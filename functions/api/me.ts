import { googleReady } from '../_lib/google'
import { currentUser, errorJson, json, publicUser, sameOriginJson, sessionCookie, type Env } from '../_lib/auth'

// GET: who is logged in. PATCH: change email preferences. DELETE: delete the account and everything tied to it.
export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const s = await currentUser(env, request)
  return json({ user: s ? publicUser(env, s.user) : null, google: googleReady(env) })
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
  // Forum posts and replies stay but lose any link to the account; votes and reports are erased.
  // (Wrapped on its own so account deletion still works before the forum tables exist.)
  await env.DB.batch([
    env.DB.prepare('DELETE FROM forum_votes WHERE user_id = ?').bind(s.user.id),
    env.DB.prepare('DELETE FROM forum_reports WHERE user_id = ?').bind(s.user.id),
    env.DB.prepare('UPDATE forum_posts SET user_id = NULL WHERE user_id = ?').bind(s.user.id),
    env.DB.prepare('UPDATE forum_replies SET user_id = NULL WHERE user_id = ?').bind(s.user.id),
  ]).catch(() => undefined)
  // Ideas that made the board stay, with no link to the account. Everything else tied to the account is erased.
  await env.DB.batch([
    env.DB.prepare('DELETE FROM request_votes WHERE user_id = ?').bind(s.user.id),
    env.DB.prepare("DELETE FROM requests WHERE user_id = ? AND status IN ('new', 'declined')").bind(s.user.id),
    env.DB.prepare('UPDATE requests SET user_id = NULL WHERE user_id = ?').bind(s.user.id),
    env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(s.user.id),
    env.DB.prepare('DELETE FROM users WHERE id = ?').bind(s.user.id),
  ])
  return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie('', 0) })
}
