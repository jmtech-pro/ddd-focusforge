import type { GradeBand } from '../lib/settings'
import type { Theme } from './themes'

export type Visual =
  | { kind: 'dots'; groups: number[]; op: '+' | '-' }
  | { kind: 'array'; rows: number; cols: number }
  | { kind: 'numberline'; start: number; move: number }
  | { kind: 'fraction'; parts: number; whole: number }
  | { kind: 'balance'; left: string; right: string }
  | { kind: 'none' }

export interface MathProblem {
  prompt: string // short form, e.g. "7 + 6 = ?"
  story?: string // themed word problem, read aloud
  answer: number
  skill: string
  visual: Visual
  steps: string[] // coach hints, one step at a time
}

const rand = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1))
const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)]

export const MATH_SKILLS: Record<GradeBand, string[]> = {
  'K-2': ['Add within 20', 'Subtract within 20'],
  '3-5': ['Multiplication facts', 'Division facts', 'Fractions of a number'],
  '6-8': ['Integers', 'One-step equations', 'Ratios', 'Percents'],
}

export function makeProblem(band: GradeBand, theme?: Theme, skill?: string): MathProblem {
  const s = skill ?? pick(MATH_SKILLS[band])
  switch (s) {
    case 'Add within 20': {
      const a = rand(1, 10), b = rand(1, 10)
      return {
        prompt: `${a} + ${b} = ?`, answer: a + b, skill: s,
        story: theme ? `${theme.hero} has ${a} ${theme.things[0]} and gets ${b} more. How many now?` : undefined,
        visual: { kind: 'dots', groups: [a, b], op: '+' },
        steps: [
          `Start with the bigger number, ${Math.max(a, b)}.`,
          `Count up ${Math.min(a, b)} more: ${countUp(Math.max(a, b), Math.min(a, b))}.`,
        ],
      }
    }
    case 'Subtract within 20': {
      const a = rand(6, 20), b = rand(1, Math.min(10, a))
      return {
        prompt: `${a} − ${b} = ?`, answer: a - b, skill: s,
        story: theme ? `${theme.hero} has ${a} ${theme.things[1]}. ${b} are used up. How many are left?` : undefined,
        visual: { kind: 'dots', groups: [a, b], op: '-' },
        steps: [`Start at ${a}.`, `Count back ${b}: ${countBack(a, b)}.`],
      }
    }
    case 'Multiplication facts': {
      const a = rand(2, 10), b = rand(2, 10)
      return {
        prompt: `${a} × ${b} = ?`, answer: a * b, skill: s,
        story: theme ? `${theme.hero} ${theme.action} ${b} ${theme.things[0]} in each of ${a} rounds. How many in all?` : undefined,
        visual: { kind: 'array', rows: a, cols: b },
        steps: [
          `${a} × ${b} means ${a} groups of ${b}.`,
          `Skip count by ${b}, ${a} times: ${skip(b, a)}.`,
        ],
      }
    }
    case 'Division facts': {
      const b = rand(2, 10), q = rand(2, 10), a = b * q
      return {
        prompt: `${a} ÷ ${b} = ?`, answer: q, skill: s,
        story: theme ? `${theme.hero} shares ${a} ${theme.things[1]} equally into ${b} groups. How many in each group?` : undefined,
        visual: { kind: 'array', rows: b, cols: q },
        steps: [
          `Think: ${b} times what number makes ${a}?`,
          `Skip count by ${b} until you reach ${a}: ${skip(b, q)}. Count how many jumps.`,
        ],
      }
    }
    case 'Fractions of a number': {
      const parts = pick([2, 3, 4, 5]), each = rand(2, 8), whole = parts * each
      return {
        prompt: `1/${parts} of ${whole} = ?`, answer: each, skill: s,
        story: theme ? `${theme.hero} gives away 1/${parts} of ${whole} ${theme.things[0]}. How many is that?` : undefined,
        visual: { kind: 'fraction', parts, whole },
        steps: [`Split ${whole} into ${parts} equal groups.`, `${whole} ÷ ${parts} = ?`],
      }
    }
    case 'Integers': {
      const a = rand(-10, 10), b = rand(-10, 10)
      const bs = b < 0 ? `(${b})` : `${b}`
      return {
        prompt: `${a} + ${bs} = ?`, answer: a + b, skill: s,
        story: theme ? `${theme.hero} is at ${a} points, then ${b >= 0 ? 'gains' : 'loses'} ${Math.abs(b)}. What is the score now?` : undefined,
        visual: { kind: 'numberline', start: a, move: b },
        steps: [
          `Start at ${a} on the number line.`,
          b >= 0 ? `Adding a positive number moves right ${b}.` : `Adding a negative number moves left ${Math.abs(b)}.`,
        ],
      }
    }
    case 'One-step equations': {
      const x = rand(2, 12)
      if (Math.random() < 0.5) {
        const k = rand(2, 15)
        return {
          prompt: `x + ${k} = ${x + k}`, answer: x, skill: s,
          visual: { kind: 'balance', left: `x + ${k}`, right: `${x + k}` },
          steps: [`Keep it balanced: subtract ${k} from both sides.`, `x = ${x + k} − ${k}`],
          story: theme ? `${theme.hero} needs ${x + k} ${theme.things[0]}. ${theme.hero} has ${k}. How many more?` : undefined,
        }
      }
      const k = rand(2, 9)
      return {
        prompt: `${k}x = ${k * x}`, answer: x, skill: s,
        visual: { kind: 'balance', left: `${k}x`, right: `${k * x}` },
        steps: [`${k}x means ${k} times x.`, `Divide both sides by ${k}: x = ${k * x} ÷ ${k}`],
      }
    }
    case 'Ratios': {
      const a = rand(1, 5), b = rand(2, 6), m = rand(2, 6)
      return {
        prompt: `${a} : ${b} = ${a * m} : ?`, answer: b * m, skill: s,
        story: theme ? `For every ${a} ${theme.things[0]}, there are ${b} ${theme.things[1]}. With ${a * m} ${theme.things[0]}, how many ${theme.things[1]}?` : undefined,
        visual: { kind: 'none' },
        steps: [`What times ${a} makes ${a * m}? It is ${m}.`, `Do the same to the other side: ${b} × ${m}.`],
      }
    }
    case 'Percents':
    default: {
      const p = pick([10, 20, 25, 50, 75]), base = pick([20, 40, 60, 80, 100, 200])
      return {
        prompt: `${p}% of ${base} = ?`, answer: (p * base) / 100, skill: 'Percents',
        story: theme ? `${theme.hero} finishes ${p}% of ${base} training reps. How many reps is that?` : undefined,
        visual: { kind: 'none' },
        steps: [`${p}% means ${p} out of 100.`, `Find 10% of ${base} first: ${base / 10}. Then scale up.`],
      }
    }
  }
}

function countUp(from: number, n: number) {
  return Array.from({ length: n }, (_, i) => from + i + 1).join(', ')
}
function countBack(from: number, n: number) {
  return Array.from({ length: n }, (_, i) => from - i - 1).join(', ')
}
function skip(by: number, times: number) {
  return Array.from({ length: times }, (_, i) => by * (i + 1)).join(', ')
}
