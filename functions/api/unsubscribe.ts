import type { Env } from '../_lib/auth'

// One-click unsubscribe link from update emails (GET shows a page, POST is RFC 8058 one-click).
async function unsubscribe(env: Env, token: string | null) {
  if (!token) return false
  const r = await env.DB.prepare('UPDATE users SET email_updates = 0, updated_at = ? WHERE unsub_token = ?').bind(Date.now(), token).run()
  return (r.meta.changes ?? 0) > 0
}

const page = (msg: string) => new Response(
  `<!doctype html><meta name="viewport" content="width=device-width"><title>FocusForge</title><body style="font-family:system-ui;max-width:480px;margin:40px auto;padding:0 16px"><h1>FocusForge</h1><p>${msg}</p><p><a href="/">Back to FocusForge</a></p></body>`,
  { headers: { 'Content-Type': 'text/html; charset=utf-8' } },
)

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const ok = await unsubscribe(env, new URL(request.url).searchParams.get('t'))
  return page(ok ? 'You are unsubscribed from FocusForge update emails.' : 'That link has expired or was already used.')
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  await unsubscribe(env, new URL(request.url).searchParams.get('t'))
  return new Response('OK')
}
