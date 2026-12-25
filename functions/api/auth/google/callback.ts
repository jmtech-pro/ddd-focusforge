import { createSession, hashPassword, iterations, randomToken, rateLimited, readCookie, type Env } from '../../../_lib/auth'
import { simplePage } from '../../../_lib/mail'
import { decodeState, exchangeCode, googleReady, STATE_COOKIE } from '../../../_lib/google'

const clearState = `${STATE_COOKIE}=; Path=/api/auth/google; HttpOnly; Secure; SameSite=Lax; Max-Age=0`
const back = '<a class="btn" href="/">Back to FocusForge</a>'
const fail = (title: string, msg: string, status = 400) => {
  const r = simplePage(title, `<p>${msg}</p>${back}`, status)
  r.headers.append('Set-Cookie', clearState)
  return r
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!googleReady(env)) return fail('Google sign-in is not set up yet', 'Please use your email and password for now.', 503)
  const q = new URL(request.url).searchParams
  const st = decodeState(readCookie(request, STATE_COOKIE))
  if (q.get('error')) return fail('Google sign-in was cancelled', 'No problem. You can try again or use your email and password.')
  const code = q.get('code')
  if (!st || !code || q.get('state') !== st.s) return fail('That sign-in link expired', 'Please go back and press Continue with Google again.')
  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown'
  if (await rateLimited(env, `google-ip:${ip}`, 30, 15 * 60_000)) return fail('Too many tries', 'Wait 15 minutes and try again.', 429)

  const id = await exchangeCode(env, request, code)
  if (!id) return fail('Google sign-in did not work', 'Please try again, or use your email and password.', 502)
  if (!id.emailVerified) return fail('Your Google email is not verified', 'Verify your email with Google first, or sign up with email and password.')

  let user = await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(id.email).first<{ id: string }>()
  if (!user) {
    // New account: same rules as the email sign-up form (grown-ups 18+ only).
    if (!st.adult) {
      return fail('Create your account first', 'There is no FocusForge account for that Google email yet. Go to 🔒 Grown-ups → Account → Create account, tick <b>I am 18 or older</b>, then press Continue with Google.')
    }
    const uid = crypto.randomUUID()
    const salt = randomToken(16)
    const iter = iterations(env)
    // Random password nobody knows. They can set a real one later with "Forgot password?".
    const hash = await hashPassword(randomToken(32), salt, iter)
    const role = ['parent', 'teacher', 'other'].includes(st.role) ? st.role : 'parent'
    const now = Date.now()
    await env.DB.prepare(
      `INSERT INTO users (id, email, pw_hash, pw_salt, pw_iter, role, email_updates, unsub_token, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).bind(uid, id.email, hash, salt, iter, role, st.updates ? 1 : 0, randomToken(24), now, now).run()
    user = { id: uid }
  }

  const headers = new Headers({ Location: '/?account=1', 'Cache-Control': 'no-store' })
  headers.append('Set-Cookie', await createSession(env, user.id))
  headers.append('Set-Cookie', clearState)
  return new Response(null, { status: 302, headers })
}
