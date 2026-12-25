import { currentUser, errorJson, isAdmin, json, rateLimited, sameOriginJson, type Env } from '../../_lib/auth'
import { nicknameProblem, normalNickname } from '../../_lib/forum'

// GET: your forum nickname. PUT { nickname }: set or change it (empty clears it).
export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const s = await currentUser(env, request)
  if (!s) return json({ nickname: null, isAdmin: false, ready: true })
  try {
    const row = await env.DB.prepare('SELECT nickname FROM users WHERE id = ?').bind(s.user.id).first<{ nickname: string | null }>()
    return json({ nickname: row?.nickname ?? null, isAdmin: isAdmin(env, s.user.email), ready: true })
  } catch {
    return json({ nickname: null, isAdmin: isAdmin(env, s.user.email), ready: false })
  }
}

export const onRequestPut: PagesFunction<Env> = async ({ request, env }) => {
  const bad = sameOriginJson(request)
  if (bad) return errorJson(bad)
  const s = await currentUser(env, request)
  if (!s) return errorJson('Please log in first.', 401)
  if (await rateLimited(env, `nick:${s.user.id}`, 10, 24 * 60 * 60_000)) return errorJson('Too many changes today. Try again tomorrow.', 429)
  const body = await request.json<Record<string, unknown>>().catch(() => ({} as Record<string, unknown>))
  const nick = normalNickname(body.nickname)
  if (nick) {
    const problem = nicknameProblem(nick)
    if (problem) return errorJson(problem)
  }
  try {
    const taken = nick ? await env.DB.prepare('SELECT 1 FROM users WHERE nickname = ? COLLATE NOCASE AND id != ?').bind(nick, s.user.id).first() : null
    if (taken) return errorJson('Someone already uses that nickname. Try another.', 409)
    await env.DB.prepare('UPDATE users SET nickname = ?, updated_at = ? WHERE id = ?').bind(nick || null, Date.now(), s.user.id).run()
  } catch {
    return errorJson('Nicknames are being set up. Please try again soon.', 503)
  }
  return json({ nickname: nick || null })
}
