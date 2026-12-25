import { isAdmin, type Env } from './auth'

// Runs a forum query with the nickname column, and again without it if the column isn't there yet.
export async function withNick<T>(_env: Env, run: (nickExpr: string) => Promise<T>): Promise<T> {
  try { return await run('u.nickname') } catch { return await run('NULL') }
}

// Turns the author's email into an "is admin" flag and drops the email, so it never leaves the server.
export function authorize<T extends Record<string, unknown>>(env: Env, row: T): Omit<T, 'email'> & { is_admin: boolean } {
  const { email, ...rest } = row
  return { ...rest, is_admin: typeof email === 'string' && isAdmin(env, email) }
}
