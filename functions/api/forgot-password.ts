import { errorJson, json, normalizeEmail, rateLimited, sameOriginJson, validEmail, type Env } from '../_lib/auth'
import { emailMode, sendOne } from '../_lib/mail'
import { makeResetToken, RESET_MINUTES } from '../_lib/reset'

// Emails a reset link. Always answers the same way, so it never reveals which emails have accounts.
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const bad = sameOriginJson(request)
  if (bad) return errorJson(bad)
  const body = await request.json<Record<string, unknown>>().catch(() => ({} as Record<string, unknown>))
  const email = normalizeEmail(body.email)
  if (!validEmail(email)) return errorJson('Enter a valid email address.')
  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown'
  if (await rateLimited(env, `forgot:${email}`, 3, 60 * 60_000) || await rateLimited(env, `forgot-ip:${ip}`, 10, 60 * 60_000)) {
    return errorJson('Too many reset requests. Try again in an hour.', 429)
  }
  if (!emailMode(env)) return errorJson('Password reset email is not available right now.', 503)

  const row = await env.DB.prepare('SELECT id, pw_hash, pw_salt FROM users WHERE email = ?').bind(email)
    .first<{ id: string; pw_hash: string; pw_salt: string }>()
  if (row) {
    const site = (env.SITE_URL || new URL(request.url).origin).replace(/\/$/, '')
    const link = `${site}/api/reset-password?t=${encodeURIComponent(await makeResetToken(row.id, row.pw_hash, row.pw_salt))}`
    await sendOne(env, {
      from: env.EMAIL_FROM!,
      to: email,
      subject: 'Reset your FocusForge password',
      text: `Someone asked to reset the password for your FocusForge account.\n\nChoose a new password here (the link works for ${RESET_MINUTES} minutes, one time):\n${link}\n\nIf this wasn't you, ignore this email and your password stays the same.`,
      html: `<div style="font-family:Verdana,Arial,sans-serif;font-size:16px;line-height:1.6;color:#1f2430;max-width:520px">
<div style="background:#e0632b;color:#fff;padding:16px 22px;border-radius:12px 12px 0 0;font-size:21px;font-weight:bold">🔥 FocusForge</div>
<div style="border:1px solid #e3dccb;border-top:0;border-radius:0 0 12px 12px;padding:20px 22px">
<p>Someone asked to reset the password for your FocusForge account.</p>
<p><a href="${link}" style="display:inline-block;background:#e0632b;color:#fff;padding:13px 26px;border-radius:12px;font-weight:bold;text-decoration:none">Choose a new password</a></p>
<p style="color:#5d6472;font-size:14px">The link works for ${RESET_MINUTES} minutes, one time. If this wasn't you, ignore this email and your password stays the same.</p>
</div></div>`,
    }).catch(() => undefined)
  }
  return json({ ok: true })
}
