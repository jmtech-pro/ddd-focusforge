import type { GradeBand } from '../lib/settings'
import { LESSONS } from './words'

// One wave of Word Blaster: a word to listen for, plus look-alike words from the same skill.
export interface BlasterWave { target: string; words: string[]; skill: string }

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
    waves.push({ target, words: shuffle(words), skill: g.skill })
  }
  return waves
}
