import { renderUpdateEmail } from '../../../src/lib/emailTemplate'
import { currentUser, errorJson, isAdmin, json, randomToken, sameOriginJson, type Env } from '../../_lib/auth'

// Admin only. GET: email setup status, subscriber count and past updates. POST: send an update email to subscribers.
function emailMode(env: Env): 'resend' | 'cloudflare' | null {
  if (!env.EMAIL_FROM) return null
  if (env.RESEND_API_KEY) return 'resend'
  if (env.EMAIL) return 'cloudflare'
  return null
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const s = await currentUser(env, request)
  if (!s || !isAdmin(env, s.user.email)) return errorJson('Not allowed.', 403)
  const subs = await env.DB.prepare('SELECT count(*) AS n FROM users WHERE email_updates = 1').first<{ n: number }>()
  const users = await env.DB.prepare('SELECT count(*) AS n FROM users').first<{ n: number }>()
  const past = await env.DB.prepare('SELECT subject, recipients, created_at FROM update_emails ORDER BY created_at DESC LIMIT 20').all()
  return json({ emailReady: emailMode(env) !== null, mode: emailMode(env), subscribers: subs?.n ?? 0, accounts: users?.n ?? 0, past: past.results })
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const bad = sameOriginJson(request)
  if (bad) return errorJson(bad)
  const s = await currentUser(env, request)
  if (!s || !isAdmin(env, s.user.email)) return errorJson('Not allowed.', 403)
  const mode = emailMode(env)
  if (!mode) return errorJson('Email sending is not set up yet. A sending domain and email service are needed.', 503)

  const body = await request.json<Record<string, unknown>>().catch(() => ({} as Record<string, unknown>))
  const subject = String(body.subject ?? '').trim().slice(0, 150)
  const text = String(body.body ?? '').trim().slice(0, 10_000)
  if (!subject || !text) return errorJson('Add a subject and a message.')
  const testOnly = body.testOnly === true

  const site = env.SITE_URL ?? new URL(request.url).origin
  const rows = testOnly
    ? [{ email: s.user.email, unsub_token: s.user.unsub_token }]
    : (await env.DB.prepare('SELECT email, unsub_token FROM users WHERE email_updates = 1').all<{ email: string; unsub_token: string }>()).results

  const messages = rows.map(r => {
    const unsub = `${site}/api/unsubscribe?t=${encodeURIComponent(r.unsub_token)}`
    const email = renderUpdateEmail({ subject, body: text, siteUrl: site, unsubscribeUrl: unsub })
    return {
      from: env.EMAIL_FROM!,
      to: r.email,
      subject,
      text: email.text,
      html: email.html,
      headers: { 'List-Unsubscribe': `<${unsub}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
    }
  })

  let sent = 0
  if (mode === 'resend') {
    for (let i = 0; i < messages.length; i += 100) {
      const batch = messages.slice(i, i + 100)
      const r = await fetch('https://api.resend.com/emails/batch', {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(batch),
      })
      if (!r.ok) return errorJson(`Email service error after ${sent} sent: ${(await r.text()).slice(0, 200)}`, 502)
      sent += batch.length
    }
  } else {
    for (const m of messages) { await env.EMAIL!.send(m); sent++ }
  }

  if (!testOnly) {
    await env.DB.prepare('INSERT INTO update_emails (id, subject, body, sent_by, recipients, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(randomToken(12), subject, text, s.user.email, sent, Date.now()).run()
  }
  return json({ sent, testOnly })
}
