// Shared helpers for accounts: password hashing, sessions, cookies, rate limits.
export interface Env {
  DB: D1Database
  ADMIN_EMAILS?: string
  EMAIL_FROM?: string
  SITE_URL?: string
  RESEND_API_KEY?: string
  PBKDF2_ITER?: string
  GOOGLE_CLIENT_ID?: string
  GOOGLE_CLIENT_SECRET?: string
  FORUM_APPROVAL?: string // '1' = new forum posts wait for the admin
  EMAIL?: { send: (msg: { from: string; to: string; subject: string; text: string; html?: string; headers?: Record<string, string> }) => Promise<unknown> }
}

export interface User {
  id: string
  email: string
  role: string
  email_updates: number
  unsub_token: string
  created_at: number
}

const enc = new TextEncoder()
export const SESSION_COOKIE = 'ff_session'
const SESSION_DAYS = 30

export function json(data: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers },
  })
}

export const errorJson = (message: string, status = 400) => json({ error: message }, status)

function b64(bytes: ArrayBuffer | Uint8Array) {
  const u = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)
  let s = ''
  for (const c of u) s += String.fromCharCode(c)
  return btoa(s)
}

export function randomToken(n = 32) {
  const u = crypto.getRandomValues(new Uint8Array(n))
  return b64(u).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export async function sha256(s: string) {
  return b64(await crypto.subtle.digest('SHA-256', enc.encode(s)))
}

export async function hashPassword(password: string, salt: string, iterations: number) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations }, key, 256)
  return b64(bits)
}

export function timingSafeEqual(a: string, b: string) {
  if (a.length !== b.length) return false
  let r = 0
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return r === 0
}

export const iterations = (env: Env) => Math.min(Math.max(Number(env.PBKDF2_ITER) || 100_000, 10_000), 100_000)

export function normalizeEmail(e: unknown) {
  return typeof e === 'string' ? e.trim().toLowerCase() : ''
}

export function validEmail(e: string) {
  return e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)
}

export function passwordProblem(p: unknown): string | null {
  if (typeof p !== 'string') return 'Enter a password.'
  if (p.length < 10) return 'Use at least 10 characters.'
  if (p.length > 200) return 'That password is too long.'
  if (/^(.)\1+$/.test(p) || /^(password|1234567890|qwertyuiop)/i.test(p)) return 'Pick a harder-to-guess password.'
  return null
}

// Blocks cross-site form posts: JSON body from our own origin only.
export function sameOriginJson(request: Request): string | null {
  const ct = request.headers.get('Content-Type') ?? ''
  if (!ct.includes('application/json')) return 'Bad request.'
  const origin = request.headers.get('Origin')
  if (origin && origin !== new URL(request.url).origin) return 'Bad request.'
  return null
}

export async function createSession(env: Env, userId: string) {
  const token = randomToken()
  const now = Date.now()
  await env.DB.prepare('INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)')
    .bind(await sha256(token), userId, now, now + SESSION_DAYS * 86_400_000).run()
  return sessionCookie(token, SESSION_DAYS * 86_400)
}

export function sessionCookie(token: string, maxAge: number) {
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`
}

export function readCookie(request: Request, name: string) {
  const header = request.headers.get('Cookie') ?? ''
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=')
    if (k === name) return v.join('=')
  }
  return null
}

export async function currentUser(env: Env, request: Request): Promise<{ user: User; tokenHash: string } | null> {
  const token = readCookie(request, SESSION_COOKIE)
  if (!token) return null
  const tokenHash = await sha256(token)
  const row = await env.DB.prepare(
    `SELECT u.id, u.email, u.role, u.email_updates, u.unsub_token, u.created_at, s.expires_at
     FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?`,
  ).bind(tokenHash).first<User & { expires_at: number }>()
  if (!row || row.expires_at < Date.now()) return null
  return { user: row, tokenHash }
}

export function isAdmin(env: Env, email: string) {
  return (env.ADMIN_EMAILS ?? '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean).includes(email.toLowerCase())
}

// Simple fixed-window rate limit stored in D1. Returns true when the caller is over the limit.
export async function rateLimited(env: Env, key: string, max: number, windowMs: number) {
  const now = Date.now()
  const row = await env.DB.prepare('SELECT count, window_start FROM rate_limits WHERE key = ?').bind(key).first<{ count: number; window_start: number }>()
  if (!row || now - row.window_start > windowMs) {
    await env.DB.prepare('INSERT OR REPLACE INTO rate_limits (key, count, window_start) VALUES (?, 1, ?)').bind(key, now).run()
    return false
  }
  if (row.count >= max) return true
  await env.DB.prepare('UPDATE rate_limits SET count = count + 1 WHERE key = ?').bind(key).run()
  return false
}

export function publicUser(env: Env, u: User) {
  return { email: u.email, role: u.role, emailUpdates: !!u.email_updates, isAdmin: isAdmin(env, u.email), createdAt: u.created_at }
}
