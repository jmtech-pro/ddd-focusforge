// Progress is stored on this device only. It can be exported as a CSV by a parent.
export type Area = 'reading' | 'math' | 'explore' | 'writing'
export const AREA_ICON: Record<Area, string> = { reading: '🧩', math: '🔢', explore: '🌎', writing: '✍️' }

export interface SkillStat {
  skill: string
  area: Area
  attempts: number
  correct: number
  hints: number
  seconds: number
}

export interface SessionLog {
  date: string // ISO date
  mode: 'practice' | 'hyperfocus'
  area: Area
  theme?: string
  minutes: number
  correct: number
  focusRating?: number // 1-5 self check-in
}

export interface Progress {
  xp: Record<Area, number>
  skills: Record<string, SkillStat>
  sessions: SessionLog[]
}

const KEY = 'ff.progress.v1'

export function emptyProgress(): Progress {
  return { xp: { reading: 0, math: 0, explore: 0, writing: 0 }, skills: {}, sessions: [] }
}

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const saved = JSON.parse(raw)
      const empty = emptyProgress()
      return { ...empty, ...saved, xp: { ...empty.xp, ...saved.xp } }
    }
  } catch { /* ignore */ }
  return emptyProgress()
}

export function saveProgress(p: Progress) {
  localStorage.setItem(KEY, JSON.stringify(p))
}

export function recordAnswer(
  p: Progress, area: Area, skill: string, correct: boolean, hinted: boolean, seconds: number,
): Progress {
  const key = `${area}:${skill}`
  const prev = p.skills[key] ?? { skill, area, attempts: 0, correct: 0, hints: 0, seconds: 0 }
  const next: SkillStat = {
    ...prev,
    attempts: prev.attempts + 1,
    correct: prev.correct + (correct ? 1 : 0),
    hints: prev.hints + (hinted ? 1 : 0),
    seconds: prev.seconds + Math.round(seconds),
  }
  return {
    ...p,
    xp: { ...p.xp, [area]: (p.xp[area] ?? 0) + (correct ? 1 : 0) },
    skills: { ...p.skills, [key]: next },
  }
}

// One finished piece of writing earns one point toward the writing belt.
export function addXp(p: Progress, area: Area, n = 1): Progress {
  return { ...p, xp: { ...p.xp, [area]: (p.xp[area] ?? 0) + n } }
}

export function addSession(p: Progress, s: SessionLog): Progress {
  return { ...p, sessions: [...p.sessions, s].slice(-500) }
}

// Belt ranks: 8 belts, 4 stripes each. One stripe per 10 correct answers.
export const BELTS = [
  { name: 'White', color: '#f4f4f4', ink: '#333' },
  { name: 'Yellow', color: '#f7d038', ink: '#333' },
  { name: 'Orange', color: '#f39233', ink: '#222' },
  { name: 'Green', color: '#3fa34d', ink: '#fff' },
  { name: 'Blue', color: '#2f6fd6', ink: '#fff' },
  { name: 'Purple', color: '#7b4bc4', ink: '#fff' },
  { name: 'Brown', color: '#7a4a26', ink: '#fff' },
  { name: 'Black', color: '#1d1d1d', ink: '#fff' },
] as const

export const PER_STRIPE = 10

export function beltFor(xp: number) {
  const stripesTotal = Math.floor(xp / PER_STRIPE)
  const last = BELTS.length - 1
  const beltIndex = Math.min(Math.floor(stripesTotal / 5), last)
  const stripes = beltIndex === last ? Math.min(stripesTotal - last * 5, 4) : stripesTotal % 5
  const toNext = PER_STRIPE - (xp % PER_STRIPE)
  return { belt: BELTS[beltIndex], beltIndex, stripes, toNext }
}

export function toCsv(p: Progress): string {
  const rows: string[] = []
  rows.push('Section,Area,Skill or mode,Attempts,Correct,Accuracy %,Hints used,Minutes,Date,Theme,Focus rating (1-5)')
  for (const s of Object.values(p.skills)) {
    const acc = s.attempts ? Math.round((100 * s.correct) / s.attempts) : 0
    rows.push(['Skill', s.area, s.skill, s.attempts, s.correct, acc, s.hints, (s.seconds / 60).toFixed(1), '', '', ''].map(csvCell).join(','))
  }
  for (const s of p.sessions) {
    rows.push(['Session', s.area, s.mode, '', s.correct, '', '', s.minutes.toFixed(1), s.date, s.theme ?? '', s.focusRating ?? ''].map(csvCell).join(','))
  }
  return rows.join('\n')
}

function csvCell(v: unknown): string {
  const s = String(v)
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}
