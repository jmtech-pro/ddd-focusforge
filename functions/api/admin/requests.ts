import { currentUser, errorJson, isAdmin, json, sameOriginJson, type Env } from '../../_lib/auth'
import { STATUSES, type Status } from '../../_lib/requests'

// Admin only. GET: every idea with who sent it. PATCH: set status and a public note. DELETE: remove an idea.
async function admin(env: Env, request: Request) {
  const s = await currentUser(env, request)
  return s && isAdmin(env, s.user.email) ? s : null
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await admin(env, request))) return errorJson('Not allowed.', 403)
  const rows = await env.DB.prepare(
    `SELECT r.id, r.kind, r.subject, r.grade_band, r.title, r.details, r.status, r.admin_note, r.created_at, u.email,
       (SELECT count(*) FROM request_votes v WHERE v.request_id = r.id) AS votes
     FROM requests r LEFT JOIN users u ON u.id = r.user_id
     ORDER BY CASE r.status WHEN 'new' THEN 0 ELSE 1 END, r.created_at DESC LIMIT 500`,
  ).all()
  return json({ requests: rows.results })
}

export const onRequestPatch: PagesFunction<Env> = async ({ request, env }) => {
  const bad = sameOriginJson(request)
  if (bad) return errorJson(bad)
  if (!(await admin(env, request))) return errorJson('Not allowed.', 403)
  const body = await request.json<Record<string, unknown>>().catch(() => ({} as Record<string, unknown>))
  const status = String(body.status) as Status
  if (!STATUSES.includes(status)) return errorJson('Unknown status.')
  const note = String(body.adminNote ?? '').trim().slice(0, 500)
  const res = await env.DB.prepare('UPDATE requests SET status = ?, admin_note = ?, updated_at = ? WHERE id = ?')
    .bind(status, note, Date.now(), String(body.id)).run()
  if (!res.meta.changes) return errorJson('Idea not found.', 404)
  return json({ ok: true })
}

export const onRequestDelete: PagesFunction<Env> = async ({ request, env }) => {
  const bad = sameOriginJson(request)
  if (bad) return errorJson(bad)
  if (!(await admin(env, request))) return errorJson('Not allowed.', 403)
  const body = await request.json<Record<string, unknown>>().catch(() => ({} as Record<string, unknown>))
  await env.DB.batch([
    env.DB.prepare('DELETE FROM request_votes WHERE request_id = ?').bind(String(body.id)),
    env.DB.prepare('DELETE FROM requests WHERE id = ?').bind(String(body.id)),
  ])
  return json({ ok: true })
}
