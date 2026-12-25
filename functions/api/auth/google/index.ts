import { randomToken, type Env } from '../../../_lib/auth'
import { simplePage } from '../../../_lib/mail'
import { encodeState, googleReady, redirectUri, STATE_COOKIE } from '../../../_lib/google'

// Starts "Continue with Google". The sign-up choices (18+, role, updates) ride along in the state cookie.
export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!googleReady(env)) return simplePage('Google sign-in is not set up yet', '<p>Please use your email and password for now.</p><a class="btn" href="/">Back to FocusForge</a>', 503)
  const q = new URL(request.url).searchParams
  const s = randomToken(24)
  const state = encodeState({ s, adult: q.get('adult') === '1', updates: q.get('updates') === '1', role: q.get('role') ?? 'parent' })
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth')
  url.search = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID!,
    redirect_uri: redirectUri(env, request),
    response_type: 'code',
    scope: 'openid email',
    state: s,
    prompt: 'select_account',
  }).toString()
  return new Response(null, {
    status: 302,
    headers: {
      Location: url.toString(),
      'Set-Cookie': `${STATE_COOKIE}=${state}; Path=/api/auth/google; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
      'Cache-Control': 'no-store',
    },
  })
}
