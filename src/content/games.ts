import type { GradeBand } from '../lib/settings'
import { LESSONS } from './words'
import { MATH_SKILLS, makeProblem, speakMath } from './math'

// One wave of a rocket game: a word to listen for, plus look-alike words from the same skill.
export interface BlasterWave {
  target: string
  words: string[]
  skill: string
  area: 'reading' | 'math'
  show?: string // shown on screen (math problems); word games only say the word
  say: string // what the game says to ask for the target
}

const shuffle = <T,>(a: readonly T[]): T[] => {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]] }
  return r
}

// Words come from the reading lessons for the chosen grade, so the game practices the same skills.
// Distractors share the target's skill (for example, other short-a words), which trains careful listening.
export function blasterWaves(band: GradeBand, count: number, choices: number): BlasterWave[] {
  const groups = LESSONS[band]
    .map(l => ({ skill: l.skill, words: [...new Set(l.items.map(i => i.parts.split('|').join('')))] }))
    .filter(g => g.words.length >= choices)
  const waves: BlasterWave[] = []
  let last = ''
  while (waves.length < count && groups.length) {
    const g = groups[Math.floor(Math.random() * groups.length)]
    const words = shuffle(g.words).slice(0, choices)
    const target = words.find(w => w !== last) ?? words[0]
    last = target
    waves.push({ target, words: shuffle(words), skill: g.skill, area: 'reading', say: `Find: ${target}` })
  }
  return waves
}

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100))

// Close-by wrong answers (off by one, two, or ten) so kids have to really solve it.
export function nearbyAnswers(answer: number, count: number): number[] {
  const out = new Set<string>([fmt(answer)])
  const steps = [1, -1, 2, -2, 10, -10, 3, -3, 5, -5]
  const shuffled = shuffle(steps)
  for (const d of shuffled) {
    if (out.size >= count) break
    const v = answer + d
    if (answer >= 0 && v < 0) continue
    out.add(fmt(v))
  }
  let k = 4
  while (out.size < count) out.add(fmt(answer + k++))
  return [...out].map(Number)
}

// Number Rocket: quick mental-math facts from the core skills for the grade.
export function mathWaves(band: GradeBand, count: number, choices: number): BlasterWave[] {
  const waves: BlasterWave[] = []
  let guard = 0
  while (waves.length < count && guard++ < count * 20) {
    const p = makeProblem(band, undefined, MATH_SKILLS[band][Math.floor(Math.random() * MATH_SKILLS[band].length)])
    if (!Number.isFinite(p.answer) || p.prompt.length > 28 || p.prompt.includes('\n')) continue
    const target = fmt(p.answer)
    if (waves.some(w => w.show === p.prompt)) continue
    waves.push({
      target,
      words: shuffle(nearbyAnswers(p.answer, choices).map(fmt)),
      skill: p.skill,
      area: 'math',
      show: p.prompt,
      say: speakMath(p.prompt),
    })
  }
  return waves
}
