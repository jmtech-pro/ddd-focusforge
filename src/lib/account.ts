// Talks to the grown-up account API (Cloudflare Pages Functions).
export interface AccountUser { email: string; role: string; emailUpdates: boolean; isAdmin: boolean; createdAt: number }

export async function call<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch(path, {
      method,
      credentials: 'same-origin',
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error("Can't reach FocusForge. Check your internet connection.")
  }
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new Error((data as { error?: string } | null)?.error ?? 'Accounts are not available here. They work on the live site.')
  return data as T
}

export const accountApi = {
  me: () => call<{ user: AccountUser | null; google?: boolean }>('/api/me'),
  forgotPassword: (email: string) => call<{ ok: true }>('/api/forgot-password', 'POST', { email }),
  signup: (b: { email: string; password: string; role: string; isAdult: boolean; emailUpdates: boolean }) => call<{ user: AccountUser }>('/api/signup', 'POST', b),
  login: (email: string, password: string) => call<{ user: AccountUser }>('/api/login', 'POST', { email, password }),
  logout: () => call<{ ok: true }>('/api/logout', 'POST', {}),
  setEmailUpdates: (on: boolean) => call<{ user: AccountUser }>('/api/me', 'PATCH', { emailUpdates: on }),
  deleteAccount: () => call<{ ok: true }>('/api/me', 'DELETE', {}),
  adminStatus: () => call<{ emailReady: boolean; mode: string | null; subscribers: number; accounts: number; past: { subject: string; recipients: number; created_at: number }[] }>('/api/admin/updates'),
  sendUpdate: (subject: string, body: string, testOnly: boolean) => call<{ sent: number; testOnly: boolean }>('/api/admin/updates', 'POST', { subject, body, testOnly }),
}
