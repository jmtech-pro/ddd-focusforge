// Shared rules for the teacher forum. Keep the lists in step with src/lib/forum.ts.
export const AREAS = ['phonemic', 'phonics', 'fluency', 'vocabulary', 'comprehension', 'writing', 'focus', 'tools', 'other'] as const
export const SUBJECTS = ['reading', 'math', 'both'] as const
export const KINDS = ['idea', 'tool', 'tip', 'question'] as const
export const GRADE_BANDS = ['Any', 'K-2', '3-5', '6-8', '9-12', 'Adults'] as const
export const REPORTS_TO_HIDE = 3

export interface PostInput { area: string; subject: string; kind: string; gradeBand: string; title: string; body: string }

// oxlint-disable-next-line no-control-regex
export const clean = (v: unknown, max: number) => String(v ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, max)

export function parsePost(b: Record<string, unknown>): PostInput | string {
  const area = String(b.area)
  if (!(AREAS as readonly string[]).includes(area)) return 'Pick an area.'
  const subject = String(b.subject)
  if (!(SUBJECTS as readonly string[]).includes(subject)) return 'Pick reading, math or both.'
  const kind = String(b.kind)
  if (!(KINDS as readonly string[]).includes(kind)) return 'Pick what kind of post this is.'
  const gradeBand = String(b.gradeBand ?? 'Any')
  if (!(GRADE_BANDS as readonly string[]).includes(gradeBand)) return 'Pick a grade level.'
  const title = clean(b.title, 140)
  if (title.length < 4) return 'Give your post a short title.'
  const body = clean(b.body, 4000)
  if (body.length < 10) return 'Add a few more words so others know what you mean.'
  return { area, subject, kind, gradeBand, title, body }
}

export const needsApproval = (env: { FORUM_APPROVAL?: string }) => env.FORUM_APPROVAL === '1'

// Nicknames: something people can be called by in the forum, never a real name.
const TITLES = /^(mr|mrs|ms|miss|mx|dr|coach|teacher|prof)\b\.?/i
const BLOCKED = /(admin|focusforge|moderator|official|staff|fuck|shit|bitch|dick|cunt|nigg|fag|porn|sex)/i
export function nicknameProblem(raw: unknown): string | null {
  const n = String(raw ?? '').trim().replace(/\s+/g, ' ')
  if (n.length < 3 || n.length > 20) return 'Use 3 to 20 characters.'
  if (!/^[A-Za-z0-9 _.-]+$/.test(n)) return 'Use letters, numbers, spaces, dots, dashes or underscores.'
  if (!/[A-Za-z]/.test(n)) return 'Include at least one letter.'
  if (n.includes('@') || /\d{6,}/.test(n)) return 'No emails or phone numbers, please.'
  if (TITLES.test(n)) return 'Skip titles like Mr. or Mrs. so your real name stays private.'
  if (/^[A-Z][a-z]+ [A-Z][a-z]+$/.test(n)) return 'That looks like a real name. Try a fun nickname instead, like "Phonics Fan 7".'
  if (BLOCKED.test(n.replace(/[\s_.-]/g, ''))) return 'Please pick a different nickname.'
  return null
}
export const normalNickname = (raw: unknown) => String(raw ?? '').trim().replace(/\s+/g, ' ')
