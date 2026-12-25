// Reads and checks the claims of a Google ID token received directly from Google's token endpoint.
export interface GoogleIdentity { email: string; emailVerified: boolean; sub: string }

export function identityFromIdToken(idToken: string | undefined, clientId: string, now = Date.now()): GoogleIdentity | null {
  const part = idToken?.split('.')[1]
  if (!part) return null
  let c: Record<string, unknown>
  try { c = JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/'))) } catch { return null }
  if (c.aud !== clientId) return null
  if (c.iss !== 'https://accounts.google.com' && c.iss !== 'accounts.google.com') return null
  if (typeof c.exp !== 'number' || c.exp * 1000 < now) return null
  if (typeof c.email !== 'string' || typeof c.sub !== 'string') return null
  return { email: c.email.toLowerCase(), emailVerified: c.email_verified === true, sub: c.sub }
}
