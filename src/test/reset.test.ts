import { describe, expect, it } from 'vitest'
import { checkResetToken, makeResetToken } from '../../functions/_lib/reset'
import { identityFromIdToken } from '../../functions/_lib/idtoken'

const uid = '123e4567-e89b-42d3-a456-426614174000'

describe('password reset tokens', () => {
  it('works once for the current password and expires', async () => {
    const now = 1_766_000_000_000
    const t = await makeResetToken(uid, 'hashA', 'saltA', now)
    expect(await checkResetToken(t, 'hashA', 'saltA', now + 1000)).toBe(true)
    expect(await checkResetToken(t, 'hashB', 'saltB', now + 1000)).toBe(false) // password changed
    expect(await checkResetToken(t, 'hashA', 'saltA', now + 61 * 60_000)).toBe(false) // expired
    expect(await checkResetToken(t.slice(0, -2) + 'xx', 'hashA', 'saltA', now)).toBe(false)
    expect(await checkResetToken('junk', 'hashA', 'saltA', now)).toBe(false)
  })
})

describe('google id token claims', () => {
  const enc = (o: object) => 'x.' + btoa(JSON.stringify(o)).replace(/=+$/, '') + '.y'
  const now = 1_766_000_000_000
  const good = { aud: 'cid', iss: 'https://accounts.google.com', exp: now / 1000 + 60, email: 'A@Gmail.com', email_verified: true, sub: '42' }
  it('accepts a valid token and lowercases the email', () => {
    expect(identityFromIdToken(enc(good), 'cid', now)).toEqual({ email: 'a@gmail.com', emailVerified: true, sub: '42' })
  })
  it('rejects wrong audience, issuer or expired', () => {
    expect(identityFromIdToken(enc({ ...good, aud: 'other' }), 'cid', now)).toBeNull()
    expect(identityFromIdToken(enc({ ...good, iss: 'evil' }), 'cid', now)).toBeNull()
    expect(identityFromIdToken(enc({ ...good, exp: now / 1000 - 1 }), 'cid', now)).toBeNull()
  })
})
