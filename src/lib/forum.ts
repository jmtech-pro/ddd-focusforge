// Teacher forum. Keep the lists in step with functions/_lib/forum.ts.
import { call } from './account'

export const AREAS = [
  { value: 'phonemic', label: 'Phonemic awareness', math: 'Number sense', emoji: '👂' },
  { value: 'phonics', label: 'Phonics', math: 'Place value & operations', emoji: '🔤' },
  { value: 'fluency', label: 'Fluency', math: 'Fact fluency', emoji: '⚡' },
  { value: 'vocabulary', label: 'Vocabulary', math: 'Math language', emoji: '📖' },
  { value: 'comprehension', label: 'Comprehension', math: 'Problem solving', emoji: '🧠' },
  { value: 'writing', label: 'Writing & spelling', math: 'Showing your thinking', emoji: '✍️' },
  { value: 'focus', label: 'Focus & self-regulation', math: 'Focus & self-regulation', emoji: '🎯' },
  { value: 'tools', label: 'Tools we use today', math: '', emoji: '🧰' },
  { value: 'other', label: 'Other', math: '', emoji: '💬' },
] as const
export type Area = (typeof AREAS)[number]['value']
export const areaInfo = (a: string) => AREAS.find(x => x.value === a) ?? AREAS[AREAS.length - 1]

export const KINDS = [
  { value: 'idea', label: '💡 Idea for FocusForge' },
  { value: 'tool', label: '🧰 Feedback on a tool we use today' },
  { value: 'tip', label: '🍎 Classroom tip that works' },
  { value: 'question', label: '❓ Question for other teachers' },
] as const
export type Kind = (typeof KINDS)[number]['value']
export const kindLabel = (k: string) => KINDS.find(x => x.value === k)?.label ?? k

export const SUBJECTS = [
  { value: 'reading', label: 'Reading' },
  { value: 'math', label: 'Math' },
  { value: 'both', label: 'Both' },
] as const
export const GRADE_BANDS = ['Any', 'K-2', '3-5', '6-8', '9-12', 'Adults'] as const
export const ROLE_LABEL: Record<string, string> = { teacher: '🍎 Teacher', parent: '🏠 Parent', other: '🙂 Grown-up' }

export interface ForumPost {
  id: string; area: Area; subject: string; kind: Kind; grade_band: string; title: string; body: string
  status: 'live' | 'pending' | 'hidden'; created_at: number; role: string; votes: number; my_vote: number; mine: number; replies?: number
  nickname: string | null; is_admin: boolean
}
export interface ForumReply { id: string; body: string; status: string; created_at: number; role: string; mine: number; nickname: string | null; is_admin: boolean }

// How an author shows up: the admin badge, or role plus nickname. Never a real name or email.
export const authorLabel = (a: { role: string; nickname: string | null; is_admin: boolean }) =>
  a.is_admin ? '🛡️ FocusForge admin' : `${ROLE_LABEL[a.role] ?? ROLE_LABEL.other}${a.nickname ? ` · ${a.nickname}` : ''}`
export interface PostInput { area: Area; subject: string; kind: Kind; gradeBand: string; title: string; body: string }
export interface AdminForum {
  posts: { id: string; title: string; body: string; status: string; area: string; created_at: number; email: string | null; reports: number }[]
  replies: { id: string; post_id: string; body: string; status: string; created_at: number; email: string | null; post_title: string; reports: number }[]
}

const enc = encodeURIComponent
export const forumApi = {
  list: (area: string, sort: 'new' | 'helpful') => call<{ posts: ForumPost[]; loggedIn: boolean }>(`/api/forum?sort=${sort}${area ? `&area=${enc(area)}` : ''}`),
  create: (b: PostInput) => call<{ id: string; status: string }>('/api/forum', 'POST', b),
  get: (id: string) => call<{ post: ForumPost; replies: ForumReply[]; loggedIn: boolean }>(`/api/forum/${enc(id)}`),
  reply: (id: string, body: string) => call<{ id: string; status: string }>(`/api/forum/${enc(id)}`, 'POST', { action: 'reply', body }),
  helpful: (id: string) => call<{ voted: boolean; votes: number }>(`/api/forum/${enc(id)}`, 'POST', { action: 'helpful' }),
  report: (id: string, replyId?: string) => call<{ ok: true }>(`/api/forum/${enc(id)}`, 'POST', { action: 'report', replyId }),
  remove: (id: string, replyId?: string) => call<{ ok: true }>(`/api/forum/${enc(id)}`, 'POST', { action: 'delete', replyId }),
  me: () => call<{ nickname: string | null; isAdmin: boolean; ready: boolean }>('/api/forum/me'),
  setNickname: (nickname: string) => call<{ nickname: string | null }>('/api/forum/me', 'PUT', { nickname }),
  adminList: () => call<AdminForum>('/api/admin/forum'),
  adminSet: (type: 'post' | 'reply', id: string, status: 'live' | 'hidden') => call<{ ok: true }>('/api/admin/forum', 'PATCH', { type, id, status }),
  adminDelete: (type: 'post' | 'reply', id: string) => call<{ ok: true }>('/api/admin/forum', 'DELETE', { type, id }),
}

// The reading pillars (from the science of reading) next to their math partners, with what FocusForge does for each.
export const PILLARS: { n: number; reading: string; readingNote: string; math: string; practice: string; focusforge: string; area: Area; added?: boolean }[] = [
  { n: 1, reading: 'Phonemic awareness', readingNote: 'Hearing and playing with sounds', math: 'Number sense & quantity', practice: 'Understanding what numbers mean, subitizing (seeing "how many" at a glance), and cardinality.', focusforge: 'Word Rocket: hear a word and find it. Sound tiles say their sound. Dot pictures in Number Dash.', area: 'phonemic' },
  { n: 2, reading: 'Phonics', readingNote: 'Decoding rules: sounds to letters', math: 'Place value & operations', practice: 'Knowing how digits stand for ones, tens and hundreds, and how +, −, ×, ÷ work.', focusforge: 'Word Builder teaches one phonics skill at a time, then practice. Maze Muncher spells with sound tiles.', area: 'phonics' },
  { n: 3, reading: 'Fluency', readingNote: 'Smooth, accurate, automatic reading', math: 'Computational fluency', practice: 'Recalling facts (7 × 8 = 56) and steps smoothly, without getting bogged down.', focusforge: 'Read-along highlighting in Dyslexic superstars. Number Rocket, Star Swarm and Road Rally build fact speed. Timers are optional.', area: 'fluency' },
  { n: 4, reading: 'Vocabulary', readingNote: 'Word meanings', math: 'Math language & symbols', practice: 'Understanding terms (quotient, area, variable) and symbols (=, <, π).', focusforge: 'Explore subjects teach key words before the quiz. Math symbols are read aloud in words.', area: 'vocabulary' },
  { n: 5, reading: 'Comprehension', readingNote: 'Making meaning', math: 'Problem solving & reasoning', practice: 'Reading a real-world word problem, choosing a strategy, and explaining why it works.', focusforge: 'Themed word problems in Hyperfocus quests, step-by-step coach hints, Explore quizzes.', area: 'comprehension' },
  { n: 6, reading: 'Writing & spelling', readingNote: 'Encoding: sounds to letters on paper', math: 'Representing & explaining', practice: 'Spelling by sound and writing ideas down; in math, drawing models and writing the equation that matches.', focusforge: 'Writing Studio (mouse, pen or finger). Maze Muncher spelling. Planned: "show your work" math pad.', area: 'writing', added: true },
  { n: 7, reading: 'Focus & self-regulation', readingNote: 'Executive function, attention, stamina', math: 'Focus & self-regulation', practice: 'Short, focused sprints, movement breaks, and noticing when your focus slips, which matters a lot for ADHD.', focusforge: 'Hyperfocus quests, movement breaks, focus check-ins, no game-over, and timers off by default.', area: 'focus', added: true },
]
