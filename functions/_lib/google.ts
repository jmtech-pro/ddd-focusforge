// "Continue with Google": standard OAuth 2.0 authorization-code flow with a state cookie.
import type { Env } from './auth'
import { identityFromIdToken, type GoogleIdentity } from './idtoken'
export { identityFromIdToken }

export const STATE_COOKIE = 'ff_gstate'
export const googleReady = (env: Env) => !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET)
export const redirectUri = (env: Env, request: Request) =>
  `${(env.SITE_URL || new URL(request.url).origin).replace(/\/$/, '')}/api/auth/google/callback`

export interface GoogleState { s: string; adult: boolean; updates: boolean; role: string }

export function encodeState(st: GoogleState) {
  return btoa(JSON.stringify(st)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
export function decodeState(v: string | null): GoogleState | null {
  if (!v) return null
  try {
    const o = JSON.parse(atob(v.replace(/-/g, '+').replace(/_/g, '/')))
    return typeof o.s === 'string' ? { s: o.s, adult: o.adult === true, updates: o.updates === true, role: String(o.role) } : null
  } catch { return null }
}

// Swaps the code for tokens directly with Google over TLS, then reads the ID token's claims.
export async function exchangeCode(env: Env, request: Request, code: string): Promise<GoogleIdentity | null> {
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: env.GOOGLE_CLIENT_ID!,
      client_secret: env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: redirectUri(env, request),
      grant_type: 'authorization_code',
    }),
  })
  if (!r.ok) return null
  const tok = (await r.json()) as { id_token?: string }
  return identityFromIdToken(tok.id_token, env.GOOGLE_CLIENT_ID!)
}

