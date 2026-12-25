// Update email layout, shared by the server (sending) and the admin screen (preview).
// Email clients need tables and inline styles, so this is plain HTML strings on purpose.

export interface UpdateEmailInput {
  subject: string
  body: string // plain text written by the admin; blank lines start new paragraphs
  siteUrl: string
  unsubscribeUrl: string
}

export function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
}

const FONT = "Verdana, 'Segoe UI', Arial, sans-serif"
const ORANGE = '#e0632b'
const INK = '#1f2430'
const MUTED = '#5d6472'
const CREAM = '#fbf7ec'

// Turns the admin's text into paragraphs, keeps single line breaks and makes web links clickable.
function bodyToHtml(body: string): string {
  return body
    .trim()
    .split(/\n\s*\n/)
    .map(p => {
      const html = escapeHtml(p.trim())
        .replace(/(https:\/\/[^\s<]+)/g, `<a href="$1" style="color:${ORANGE};">$1</a>`)
        .replace(/\n/g, '<br>')
      return `<p style="margin:0 0 18px;font-family:${FONT};font-size:17px;line-height:1.7;color:${INK};">${html}</p>`
    })
    .join('\n')
}

export function renderUpdateEmail({ subject, body, siteUrl, unsubscribeUrl }: UpdateEmailInput): { html: string; text: string } {
  const preheader = escapeHtml(body.trim().split('\n')[0].slice(0, 110))
  const site = escapeHtml(siteUrl)
  const unsub = escapeHtml(unsubscribeUrl)

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background:${CREAM};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${CREAM};">
  <tr><td align="center" style="padding:24px 12px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#ffffff;border:1px solid #e3dccb;border-radius:16px;">
      <tr><td style="background:${ORANGE};border-radius:16px 16px 0 0;padding:22px 28px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
          <td style="font-size:34px;line-height:1;padding-right:12px;">🔥</td>
          <td>
            <div style="font-family:${FONT};font-size:24px;font-weight:bold;color:#ffffff;letter-spacing:0.5px;">FocusForge</div>
            <div style="font-family:${FONT};font-size:13px;color:#fff3e6;">by DDD · Dynamic Dyslexia Duo</div>
          </td>
        </tr></table>
      </td></tr>
      <tr><td style="padding:28px 28px 8px;">
        <h1 style="margin:0 0 18px;font-family:${FONT};font-size:22px;line-height:1.35;color:${INK};">${escapeHtml(subject)}</h1>
        ${bodyToHtml(body)}
      </td></tr>
      <tr><td align="center" style="padding:6px 28px 30px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
          <td align="center" bgcolor="${ORANGE}" style="border-radius:12px;">
            <a href="${site}" style="display:inline-block;padding:14px 30px;font-family:${FONT};font-size:17px;font-weight:bold;color:#ffffff;text-decoration:none;border-radius:12px;">Open FocusForge</a>
          </td>
        </tr></table>
      </td></tr>
      <tr><td style="padding:18px 28px 24px;border-top:1px solid #e3dccb;">
        <p style="margin:0 0 8px;font-family:${FONT};font-size:13px;line-height:1.6;color:${MUTED};">
          Your focus is a superpower. Thanks for learning with us.
        </p>
        <p style="margin:0;font-family:${FONT};font-size:13px;line-height:1.6;color:${MUTED};">
          You're getting this because you asked for FocusForge update emails.
          <a href="${unsub}" style="color:${MUTED};text-decoration:underline;">Unsubscribe</a> any time with one click.
        </p>
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`

  const text = `FocusForge, by DDD (Dynamic Dyslexia Duo)

${subject}

${body.trim()}

Open FocusForge: ${siteUrl}

You're getting this because you asked for FocusForge update emails.
Unsubscribe any time: ${unsubscribeUrl}`

  return { html, text }
}
