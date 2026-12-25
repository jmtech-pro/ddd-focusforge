import { errorJson, hashPassword, iterations, json, passwordProblem, randomToken, rateLimited, sameOriginJson, type Env } from '../_lib/auth'
import { esc, simplePage } from '../_lib/mail'
import { checkResetToken, parseResetToken } from '../_lib/reset'

type Row = { id: string; email: string; pw_hash: string; pw_salt: string }

async function lookup(env: Env, token: string): Promise<Row | null> {
  const t = parseResetToken(token)
  if (!t) return null
  const row = await env.DB.prepare('SELECT id, email, pw_hash, pw_salt FROM users WHERE id = ?').bind(t.userId).first<Row>()
  return row && (await checkResetToken(token, row.pw_hash, row.pw_salt)) ? row : null
}

const expired = () => simplePage('This link has expired', `<p>Reset links work for one hour and only once.</p><p>Open FocusForge, go to 🔒 Grown-ups → Account → Log in, and press <b>Forgot password?</b> to get a new one.</p><a class="btn" href="/">Back to FocusForge</a>`, 400)

// The link in the email opens this page. It posts the new password back as JSON.
export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const token = new URL(request.url).searchParams.get('t') ?? ''
  const row = await lookup(env, token)
  if (!row) return expired()
  return simplePage('Choose a new password', `
<p>For <b>${esc(row.email)}</b></p>
<form id="f"><label for="p">New password <small>(at least 10 characters)</small></label><input id="p" type="password" autocomplete="new-password" minlength="10" required>
<label for="c">Confirm new password</label><input id="c" type="password" autocomplete="new-password" required>
<p id="m" role="alert"></p><button>Save new password</button></form>
<script>
const f=document.getElementById('f'),m=document.getElementById('m');
f.addEventListener('submit',async e=>{e.preventDefault();m.className='';m.textContent='';
const p=document.getElementById('p').value,c=document.getElementById('c').value;
if(p!==c){m.className='err';m.textContent="The passwords don't match.";return}
const r=await fetch(location.pathname,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:${JSON.stringify(token)},password:p})});
const d=await r.json().catch(()=>({}));
if(!r.ok){m.className='err';m.textContent=d.error||'Something went wrong. Try again.';return}
f.outerHTML='<p class="ok">Your password is changed. You are logged out everywhere else.</p><a class="btn" href="/">Open FocusForge and log in</a>'});
</script>`)
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const bad = sameOriginJson(request)
  if (bad) return errorJson(bad)
  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown'
  if (await rateLimited(env, `reset-ip:${ip}`, 20, 60 * 60_000)) return errorJson('Too many tries. Try again later.', 429)
  const body = await request.json<Record<string, unknown>>().catch(() => ({} as Record<string, unknown>))
  const row = await lookup(env, typeof body.token === 'string' ? body.token : '')
  if (!row) return errorJson('This link has expired. Ask for a new one from the Log in screen.', 400)
  const pwErr = passwordProblem(body.password)
  if (pwErr) return errorJson(pwErr)
  const salt = randomToken(16)
  const iter = iterations(env)
  const hash = await hashPassword(body.password as string, salt, iter)
  await env.DB.batch([
    env.DB.prepare('UPDATE users SET pw_hash = ?, pw_salt = ?, pw_iter = ?, updated_at = ? WHERE id = ?').bind(hash, salt, iter, Date.now(), row.id),
    env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(row.id),
  ])
  return json({ ok: true })
}
