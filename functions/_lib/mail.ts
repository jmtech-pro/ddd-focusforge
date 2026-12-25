import type { Env } from './auth'

export interface Mail { from: string; to: string; subject: string; text: string; html?: string; headers?: Record<string, string> }

export const emailMode = (env: Env) => (env.RESEND_API_KEY ? 'resend' : env.EMAIL ? 'cloudflare' : null)

// Sends one email through whichever service is set up. Throws when none is, or when sending fails.
export async function sendOne(env: Env, m: Mail) {
  const mode = emailMode(env)
  if (!mode || !env.EMAIL_FROM) throw new Error('Email is not set up.')
  if (mode === 'resend') {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(m),
    })
    if (!r.ok) throw new Error(`Email service error: ${(await r.text()).slice(0, 200)}`)
  } else {
    await env.EMAIL!.send(m)
  }
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// Small standalone page in FocusForge colors, used by links that open from email or Google.
export function simplePage(title: string, bodyHtml: string, status = 200) {
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)} · FocusForge</title>
<style>body{margin:0;background:#fbf7ec;font-family:Verdana,'Segoe UI',Arial,sans-serif;color:#1f2430;line-height:1.6}
.box{max-width:460px;margin:40px auto;background:#fff;border:1px solid #e3dccb;border-radius:16px;overflow:hidden}
.top{background:#e0632b;color:#fff;padding:18px 24px;font-size:22px;font-weight:bold}.in{padding:22px 24px}
label{display:block;margin:12px 0 4px;font-weight:bold}input[type=password],input[type=text]{width:100%;box-sizing:border-box;padding:12px;font-size:17px;border:2px solid #d8cfbb;border-radius:10px}
button,.btn{display:inline-block;margin-top:16px;background:#e0632b;color:#fff;border:0;border-radius:12px;padding:13px 24px;font-size:17px;font-weight:bold;text-decoration:none;cursor:pointer}
.err{color:#b3261e;font-weight:bold}.ok{color:#1d7a3a;font-weight:bold}small{color:#5d6472}</style></head>
<body><div class="box"><div class="top">🔥 FocusForge</div><div class="in"><h1 style="font-size:21px;margin:0 0 12px">${esc(title)}</h1>${bodyHtml}</div></div></body></html>`,
    { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY' } },
  )
}
export { esc }
