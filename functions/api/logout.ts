import { currentUser, errorJson, json, sameOriginJson, sessionCookie, type Env } from '../_lib/auth'

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const bad = sameOriginJson(request)
  if (bad) return errorJson(bad)
  const s = await currentUser(env, request)
  if (s) await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(s.tokenHash).run()
  return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie('', 0) })
}
