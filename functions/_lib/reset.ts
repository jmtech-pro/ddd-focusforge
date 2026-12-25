// Password reset links. Stateless: the token is signed with the account's current password hash,
// so it stops working as soon as the password changes (single use) and after it expires.
const enc = new TextEncoder()
export const RESET_MINUTES = 60

const b64url = (buf: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

async function sign(secret: string, msg: string) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return b64url(await crypto.subtle.sign('HMAC', key, enc.encode(msg)))
}

export async function makeResetToken(userId: string, pwHash: string, pwSalt: string, now = Date.now()) {
  const exp = now + RESET_MINUTES * 60_000
  return `${userId}.${exp}.${await sign(pwHash + pwSalt, `reset:${userId}:${exp}`)}`
}

export function parseResetToken(token: string) {
  const m = /^([0-9a-f-]{36})\.(\d{13})\.([A-Za-z0-9_-]{43})$/.exec(token)
  return m ? { userId: m[1], exp: Number(m[2]), sig: m[3] } : null
}

export async function checkResetToken(token: string, pwHash: string, pwSalt: string, now = Date.now()) {
  const t = parseResetToken(token)
  if (!t || t.exp < now) return false
  const want = await sign(pwHash + pwSalt, `reset:${t.userId}:${t.exp}`)
  let r = want.length ^ t.sig.length
  for (let i = 0; i < Math.min(want.length, t.sig.length); i++) r |= want.charCodeAt(i) ^ t.sig.charCodeAt(i)
  return r === 0
}
