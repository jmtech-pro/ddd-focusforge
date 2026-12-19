// Feature requests and content suggestions from grown-ups. Keep the lists in step with functions/_lib/requests.ts.
import { call } from './account'

export const KIND_OPTIONS = [
  { value: 'feature', label: 'New app feature', help: 'Something FocusForge should do' },
  { value: 'subject', label: 'A subject or class', help: 'Like geography, history or civics' },
  { value: 'course', label: 'A course or lesson series', help: 'A path of lessons on one topic' },
  { value: 'content', label: 'Content', help: 'A topic, theme, book or kind of practice' },
  { value: 'other', label: 'Something else', help: '' },
] as const
export type Kind = (typeof KIND_OPTIONS)[number]['value']

export const SUBJECTS = [
  'Reading', 'Writing', 'Spelling', 'Math', 'Pre-algebra', 'Algebra', 'Geometry', 'Science',
  'Social studies', 'Geography', 'History', 'Civics', 'Coding', 'Art and music', 'Languages',
  'Life skills', 'Focus and study skills', 'App feature', 'Other',
] as const
export const GRADE_BANDS = ['Any', 'K-2', '3-5', '6-8', '9-12', 'Adults'] as const
export const STATUSES = ['new', 'planned', 'building', 'done', 'declined'] as const
export type Status = (typeof STATUSES)[number]
export const STATUS_LABEL: Record<Status, string> = {
  new: '📨 Sent', planned: '🗺️ Planned', building: '🔨 Building', done: '✅ Done', declined: '💤 Not now',
}

export interface IdeaRow {
  id: string; kind: Kind; subject: string; grade_band: string; title: string; details: string
  status: Status; admin_note: string; created_at: number
}
export interface BoardRow extends IdeaRow { votes: number; my_vote: number }
export interface AdminRow extends IdeaRow { votes: number; email: string | null }
export interface IdeaInput { kind: Kind; subject: string; gradeBand: string; title: string; details: string }

export const requestsApi = {
  list: () => call<{ board: BoardRow[]; mine: IdeaRow[]; loggedIn: boolean }>('/api/requests'),
  send: (b: IdeaInput) => call<{ id: string }>('/api/requests', 'POST', b),
  vote: (id: string) => call<{ voted: boolean; votes: number }>(`/api/requests/${encodeURIComponent(id)}`, 'POST', {}),
  remove: (id: string) => call<{ ok: true }>(`/api/requests/${encodeURIComponent(id)}`, 'DELETE', {}),
  adminList: () => call<{ requests: AdminRow[] }>('/api/admin/requests'),
  adminSet: (id: string, status: Status, adminNote: string) => call<{ ok: true }>('/api/admin/requests', 'PATCH', { id, status, adminNote }),
  adminDelete: (id: string) => call<{ ok: true }>('/api/admin/requests', 'DELETE', { id }),
}

export const kindLabel = (k: string) => KIND_OPTIONS.find(o => o.value === k)?.label ?? k
