import { currentUser, errorJson, json, sameOriginJson, type Env } from '../../_lib/auth'
import { BOARD_STATUSES } from '../../_lib/requests'

// POST: toggle your "me too" vote on a board idea. DELETE: take back one of your own ideas that is still new.
export const onRequestPost: PagesFunction<Env> = async ({ request, env, params }) => {
  const bad = sameOriginJson(request)
  if (bad) return errorJson(bad)
  const s = await currentUser(env, request)
  if (!s) return errorJson('Please log in to vote.', 401)
  const id = String(params.id)
  const row = await env.DB.prepare('SELECT status FROM requests WHERE id = ?').bind(id).first<{ status: string }>()
  if (!row || !(BOARD_STATUSES as readonly string[]).includes(row.status)) return errorJson('That idea is not on the board.', 404)
  const had = await env.DB.prepare('SELECT 1 FROM request_votes WHERE request_id = ? AND user_id = ?').bind(id, s.user.id).first()
  if (had) await env.DB.prepare('DELETE FROM request_votes WHERE request_id = ? AND user_id = ?').bind(id, s.user.id).run()
  else await env.DB.prepare('INSERT INTO request_votes (request_id, user_id, created_at) VALUES (?, ?, ?)').bind(id, s.user.id, Date.now()).run()
  const n = await env.DB.prepare('SELECT count(*) AS n FROM request_votes WHERE request_id = ?').bind(id).first<{ n: number }>()
  return json({ voted: !had, votes: n?.n ?? 0 })
}

export const onRequestDelete: PagesFunction<Env> = async ({ request, env, params }) => {
  const bad = sameOriginJson(request)
  if (bad) return errorJson(bad)
  const s = await currentUser(env, request)
  if (!s) return errorJson('Please log in.', 401)
  const res = await env.DB.prepare("DELETE FROM requests WHERE id = ? AND user_id = ? AND status IN ('new', 'declined')").bind(String(params.id), s.user.id).run()
  if (!res.meta.changes) return errorJson('That idea is already on the board, so it stays.', 409)
  return json({ ok: true })
}
