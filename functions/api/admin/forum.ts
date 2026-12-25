import { currentUser, errorJson, isAdmin, json, sameOriginJson, type Env } from '../../_lib/auth'

// Admin only. GET: posts and replies that need a look (pending, hidden or reported), with who wrote them.
// PATCH { type, id, status }: publish or hide. DELETE { type, id }: remove for good.
async function admin(env: Env, request: Request) {
  const s = await currentUser(env, request)
  return s && isAdmin(env, s.user.email) ? s : null
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await admin(env, request))) return errorJson('Not allowed.', 403)
  const posts = await env.DB.prepare(
    `SELECT p.id, p.title, p.body, p.status, p.area, p.created_at, u.email,
       (SELECT count(*) FROM forum_reports r WHERE r.target_id = p.id) AS reports
     FROM forum_posts p LEFT JOIN users u ON u.id = p.user_id
     WHERE p.status != 'live' OR EXISTS(SELECT 1 FROM forum_reports r WHERE r.target_id = p.id)
     ORDER BY p.created_at DESC LIMIT 200`,
  ).all()
  const replies = await env.DB.prepare(
    `SELECT r.id, r.post_id, r.body, r.status, r.created_at, u.email, p.title AS post_title,
       (SELECT count(*) FROM forum_reports x WHERE x.target_id = r.id) AS reports
     FROM forum_replies r LEFT JOIN users u ON u.id = r.user_id LEFT JOIN forum_posts p ON p.id = r.post_id
     WHERE r.status != 'live' OR EXISTS(SELECT 1 FROM forum_reports x WHERE x.target_id = r.id)
     ORDER BY r.created_at DESC LIMIT 200`,
  ).all()
  return json({ posts: posts.results, replies: replies.results })
}

const tableFor = (t: unknown) => (t === 'reply' ? 'forum_replies' : t === 'post' ? 'forum_posts' : null)

export const onRequestPatch: PagesFunction<Env> = async ({ request, env }) => {
  const bad = sameOriginJson(request)
  if (bad) return errorJson(bad)
  if (!(await admin(env, request))) return errorJson('Not allowed.', 403)
  const b = await request.json<Record<string, unknown>>().catch(() => ({} as Record<string, unknown>))
  const table = tableFor(b.type)
  const status = String(b.status)
  if (!table || !['live', 'hidden'].includes(status)) return errorJson('Bad request.')
  await env.DB.prepare(`UPDATE ${table} SET status = ? WHERE id = ?`).bind(status, String(b.id)).run()
  if (status === 'live') await env.DB.prepare('DELETE FROM forum_reports WHERE target_id = ?').bind(String(b.id)).run()
  return json({ ok: true })
}

export const onRequestDelete: PagesFunction<Env> = async ({ request, env }) => {
  const bad = sameOriginJson(request)
  if (bad) return errorJson(bad)
  if (!(await admin(env, request))) return errorJson('Not allowed.', 403)
  const b = await request.json<Record<string, unknown>>().catch(() => ({} as Record<string, unknown>))
  const table = tableFor(b.type)
  if (!table) return errorJson('Bad request.')
  const id = String(b.id)
  const stmts = [env.DB.prepare(`DELETE FROM ${table} WHERE id = ?`).bind(id), env.DB.prepare('DELETE FROM forum_reports WHERE target_id = ?').bind(id)]
  if (table === 'forum_posts') stmts.push(env.DB.prepare('DELETE FROM forum_replies WHERE post_id = ?').bind(id), env.DB.prepare('DELETE FROM forum_votes WHERE post_id = ?').bind(id))
  await env.DB.batch(stmts)
  return json({ ok: true })
}
