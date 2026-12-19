import { currentUser, errorJson, json, rateLimited, sameOriginJson, type Env } from '../../_lib/auth'
import { BOARD_STATUSES, parseRequest } from '../../_lib/requests'

// GET: the public idea board (no names or emails), plus your own ideas when logged in.
// POST: send a new idea. Grown-up accounts only.
const boardSql = `SELECT r.id, r.kind, r.subject, r.grade_band, r.title, r.details, r.status, r.admin_note, r.created_at,
    (SELECT count(*) FROM request_votes v WHERE v.request_id = r.id) AS votes,
    EXISTS(SELECT 1 FROM request_votes v WHERE v.request_id = r.id AND v.user_id = ?) AS my_vote
  FROM requests r WHERE r.status IN (${BOARD_STATUSES.map(() => '?').join(', ')})
  ORDER BY CASE r.status WHEN 'building' THEN 0 WHEN 'planned' THEN 1 ELSE 2 END, votes DESC, r.created_at DESC LIMIT 200`

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const s = await currentUser(env, request)
  const board = await env.DB.prepare(boardSql).bind(s?.user.id ?? '', ...BOARD_STATUSES).all()
  const mine = s
    ? (await env.DB.prepare(
        `SELECT id, kind, subject, grade_band, title, details, status, admin_note, created_at FROM requests
         WHERE user_id = ? ORDER BY created_at DESC LIMIT 100`,
      ).bind(s.user.id).all()).results
    : []
  return json({ board: board.results, mine, loggedIn: !!s })
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const bad = sameOriginJson(request)
  if (bad) return errorJson(bad)
  const s = await currentUser(env, request)
  if (!s) return errorJson('Please log in to a grown-up account to send ideas.', 401)
  if (await rateLimited(env, `request:${s.user.id}`, 10, 24 * 60 * 60_000)) return errorJson("You've sent 10 ideas today. Thank you! Try again tomorrow.", 429)

  const body = await request.json<Record<string, unknown>>().catch(() => ({} as Record<string, unknown>))
  const r = parseRequest(body)
  if (typeof r === 'string') return errorJson(r)
  const id = crypto.randomUUID()
  const now = Date.now()
  await env.DB.prepare(
    `INSERT INTO requests (id, user_id, kind, subject, grade_band, title, details, status, admin_note, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'new', '', ?, ?)`,
  ).bind(id, s.user.id, r.kind, r.subject, r.gradeBand, r.title, r.details, now, now).run()
  return json({ id }, 201)
}
