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
