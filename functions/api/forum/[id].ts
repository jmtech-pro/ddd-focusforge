import { currentUser, errorJson, isAdmin, json, rateLimited, sameOriginJson, type Env } from '../../_lib/auth'
import { clean, needsApproval, REPORTS_TO_HIDE } from '../../_lib/forum'
import { authorize, withNick } from '../../_lib/forumAuthors'

// GET: one post with its replies. POST { action }: reply, helpful (toggle), report, or delete your own post or reply.
export const onRequestGet: PagesFunction<Env> = async ({ request, env, params }) => {
  const s = await currentUser(env, request)
  const uid = s?.user.id ?? ''
  const id = String(params.id)
  const post = await withNick(env, nick => env.DB.prepare(
    `SELECT p.id, p.area, p.subject, p.kind, p.grade_band, p.title, p.body, p.status, p.created_at, COALESCE(u.role, 'other') AS role,
       u.email AS email, ${nick} AS nickname,
       (SELECT count(*) FROM forum_votes v WHERE v.post_id = p.id) AS votes,
       EXISTS(SELECT 1 FROM forum_votes v WHERE v.post_id = p.id AND v.user_id = ?) AS my_vote,
       (p.user_id = ?) AS mine
     FROM forum_posts p LEFT JOIN users u ON u.id = p.user_id
     WHERE p.id = ? AND (p.status = 'live' OR (p.user_id = ? AND p.status = 'pending'))`,
  ).bind(uid, uid, id, uid).first<Record<string, unknown>>())
  if (!post) return errorJson('That post is not available.', 404)
  const replies = await withNick(env, nick => env.DB.prepare(
    `SELECT r.id, r.body, r.status, r.created_at, COALESCE(u.role, 'other') AS role, u.email AS email, ${nick} AS nickname, (r.user_id = ?) AS mine
     FROM forum_replies r LEFT JOIN users u ON u.id = r.user_id
     WHERE r.post_id = ? AND (r.status = 'live' OR (r.user_id = ? AND r.status = 'pending'))
     ORDER BY r.created_at ASC LIMIT 500`,
  ).bind(uid, id, uid).all())
  return json({ post: authorize(env, post), replies: replies.results.map(r => authorize(env, r)), loggedIn: !!s })
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env, params }) => {
  const bad = sameOriginJson(request)
  if (bad) return errorJson(bad)
  const s = await currentUser(env, request)
  if (!s) return errorJson('Please log in to a grown-up account first.', 401)
  const id = String(params.id)
  const body = await request.json<Record<string, unknown>>().catch(() => ({} as Record<string, unknown>))
  const action = String(body.action)
  const post = await env.DB.prepare("SELECT id, user_id, status FROM forum_posts WHERE id = ?").bind(id).first<{ id: string; user_id: string | null; status: string }>()
  if (!post || (post.status !== 'live' && post.user_id !== s.user.id)) return errorJson('That post is not available.', 404)
  const now = Date.now()

  if (action === 'reply') {
    if (post.status !== 'live') return errorJson('Replies open once the post is published.', 409)
    if (await rateLimited(env, `forum-reply:${s.user.id}`, 40, 24 * 60 * 60_000)) return errorJson("You've replied a lot today. Thank you! Try again tomorrow.", 429)
    const text = clean(body.body, 3000)
    if (text.length < 2) return errorJson('Write a reply first.')
    const rid = crypto.randomUUID()
    const status = needsApproval(env) ? 'pending' : 'live'
    await env.DB.prepare('INSERT INTO forum_replies (id, post_id, user_id, body, status, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(rid, id, s.user.id, text, status, now).run()
    return json({ id: rid, status }, 201)
  }

  if (action === 'helpful') {
    const had = await env.DB.prepare('SELECT 1 FROM forum_votes WHERE post_id = ? AND user_id = ?').bind(id, s.user.id).first()
    if (had) await env.DB.prepare('DELETE FROM forum_votes WHERE post_id = ? AND user_id = ?').bind(id, s.user.id).run()
    else await env.DB.prepare('INSERT INTO forum_votes (post_id, user_id, created_at) VALUES (?, ?, ?)').bind(id, s.user.id, now).run()
    const n = await env.DB.prepare('SELECT count(*) AS n FROM forum_votes WHERE post_id = ?').bind(id).first<{ n: number }>()
    return json({ voted: !had, votes: n?.n ?? 0 })
  }

  if (action === 'report') {
    // The target is the post itself or one of its replies.
    const target = String(body.replyId ?? id)
    const table = target === id ? 'forum_posts' : 'forum_replies'
    if (table === 'forum_replies') {
      const r = await env.DB.prepare('SELECT 1 FROM forum_replies WHERE id = ? AND post_id = ?').bind(target, id).first()
      if (!r) return errorJson('Reply not found.', 404)
    }
    await env.DB.prepare('INSERT OR IGNORE INTO forum_reports (target_id, user_id, created_at) VALUES (?, ?, ?)').bind(target, s.user.id, now).run()
    const n = await env.DB.prepare('SELECT count(*) AS n FROM forum_reports WHERE target_id = ?').bind(target).first<{ n: number }>()
    if ((n?.n ?? 0) >= REPORTS_TO_HIDE || isAdmin(env, s.user.email)) {
      await env.DB.prepare(`UPDATE ${table} SET status = 'hidden' WHERE id = ?`).bind(target).run()
    }
    return json({ ok: true })
  }

  if (action === 'delete') {
    const replyId = body.replyId ? String(body.replyId) : null
    const res = replyId
      ? await env.DB.prepare('DELETE FROM forum_replies WHERE id = ? AND post_id = ? AND user_id = ?').bind(replyId, id, s.user.id).run()
      : await env.DB.prepare('DELETE FROM forum_posts WHERE id = ? AND user_id = ?').bind(id, s.user.id).run()
    if (!res.meta.changes) return errorJson('You can only delete your own posts.', 403)
    if (!replyId) await env.DB.batch([
      env.DB.prepare('DELETE FROM forum_replies WHERE post_id = ?').bind(id),
      env.DB.prepare('DELETE FROM forum_votes WHERE post_id = ?').bind(id),
    ])
    return json({ ok: true })
  }
  return errorJson('Unknown action.')
}
