import { currentUser, errorJson, json, rateLimited, sameOriginJson, type Env } from '../../_lib/auth'
import { authorize, withNick } from '../../_lib/forumAuthors'
import { AREAS, needsApproval, parsePost } from '../../_lib/forum'

// GET: forum posts (newest or most helpful, optionally one area). Anyone can read; names and emails are never shown.
// POST: start a new post. Grown-up accounts only.
export const onRequestGet: PagesFunction<Env> = async ctx => {
  try { return await list(ctx) } catch { return errorJson('The teacher forum is being set up. Please check back soon.', 503) }
}

const list: PagesFunction<Env> = async ({ request, env }) => {
  const s = await currentUser(env, request)
  const q = new URL(request.url).searchParams
  const area = q.get('area')
  const helpful = q.get('sort') === 'helpful'
  const areaOk = area && (AREAS as readonly string[]).includes(area)
  const uid = s?.user.id ?? ''
  const rows = await withNick(env, nick => env.DB.prepare(
    `SELECT p.id, p.area, p.subject, p.kind, p.grade_band, p.title, p.body, p.status, p.created_at,
       COALESCE(u.role, 'other') AS role, u.email AS email, ${nick} AS nickname,
       (SELECT count(*) FROM forum_votes v WHERE v.post_id = p.id) AS votes,
       (SELECT count(*) FROM forum_replies r WHERE r.post_id = p.id AND r.status = 'live') AS replies,
       EXISTS(SELECT 1 FROM forum_votes v WHERE v.post_id = p.id AND v.user_id = ?) AS my_vote,
       (p.user_id = ?) AS mine
     FROM forum_posts p LEFT JOIN users u ON u.id = p.user_id
     WHERE (p.status = 'live' OR (p.user_id = ? AND p.status = 'pending')) ${areaOk ? 'AND p.area = ?' : ''}
     ORDER BY ${helpful ? 'votes DESC, ' : ''}p.created_at DESC LIMIT 200`,
  ).bind(uid, uid, uid, ...(areaOk ? [area] : [])).all())
  return json({ posts: rows.results.map(r => authorize(env, r)), loggedIn: !!s })
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const bad = sameOriginJson(request)
  if (bad) return errorJson(bad)
  const s = await currentUser(env, request)
  if (!s) return errorJson('Please log in to a grown-up account to post.', 401)
  if (await rateLimited(env, `forum-post:${s.user.id}`, 10, 24 * 60 * 60_000)) return errorJson("You've posted 10 times today. Thank you! Try again tomorrow.", 429)
  const body = await request.json<Record<string, unknown>>().catch(() => ({} as Record<string, unknown>))
  const p = parsePost(body)
  if (typeof p === 'string') return errorJson(p)
  const id = crypto.randomUUID()
  const now = Date.now()
  const status = needsApproval(env) ? 'pending' : 'live'
  await env.DB.prepare(
    `INSERT INTO forum_posts (id, user_id, area, subject, kind, grade_band, title, body, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).bind(id, s.user.id, p.area, p.subject, p.kind, p.gradeBand, p.title, p.body, status, now, now).run()
  return json({ id, status }, 201)
}
