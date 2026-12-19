// Shared rules for feature requests and content suggestions.
export const KINDS = ['feature', 'subject', 'course', 'content', 'other'] as const
export const SUBJECTS = [
  'Reading', 'Writing', 'Spelling', 'Math', 'Pre-algebra', 'Algebra', 'Geometry', 'Science',
  'Social studies', 'Geography', 'History', 'Civics', 'Coding', 'Art and music', 'Languages',
  'Life skills', 'Focus and study skills', 'App feature', 'Other',
] as const
export const GRADE_BANDS = ['Any', 'K-2', '3-5', '6-8', '9-12', 'Adults'] as const
export const STATUSES = ['new', 'planned', 'building', 'done', 'declined'] as const
// Ideas the admin has accepted show on the board that every grown-up can see and vote on.
export const BOARD_STATUSES = ['planned', 'building', 'done'] as const

export type Kind = (typeof KINDS)[number]
export type Status = (typeof STATUSES)[number]

export interface RequestInput { kind: Kind; subject: string; gradeBand: string; title: string; details: string }

// Strip control characters other than tab and newlines.
// oxlint-disable-next-line no-control-regex
const clean = (v: unknown, max: number) => String(v ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, max)

export function parseRequest(body: Record<string, unknown>): RequestInput | string {
  const kind = String(body.kind) as Kind
  if (!KINDS.includes(kind)) return 'Pick what kind of idea this is.'
  const subject = String(body.subject ?? '')
  if (!(SUBJECTS as readonly string[]).includes(subject)) return 'Pick a subject.'
  const gradeBand = String(body.gradeBand ?? 'Any')
  if (!(GRADE_BANDS as readonly string[]).includes(gradeBand)) return 'Pick a grade level.'
  const title = clean(body.title, 120)
  if (title.length < 3) return 'Give your idea a short title.'
  const details = clean(body.details, 2000)
  return { kind, subject, gradeBand, title, details }
}
