import { bandAtLeast, type GradeBand } from '../lib/settings'
import type { Theme } from './themes'

export type Visual =
  | { kind: 'dots'; groups: number[]; op: '+' | '-' }
  | { kind: 'array'; rows: number; cols: number }
  | { kind: 'numberline'; start: number; move: number }
  | { kind: 'fraction'; parts: number; whole: number }
  | { kind: 'balance'; left: string; right: string }
  | { kind: 'shape'; shape: 'rect' | 'triangle' | 'right' | 'box' | 'circle'; labels: string[] }
  | { kind: 'grid'; points: [number, number][] }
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
  '9-12': ['Percent change', 'Mean and median'],
}

// Math courses that span several grades. A course shows from its lowest band up.
export interface MathCourse { id: string; name: string; grades: string; minBand: GradeBand; emoji: string; skills: string[] }
export const MATH_COURSES: MathCourse[] = [
  { id: 'prealgebra', name: 'Pre-algebra', grades: 'Grades 6-12', minBand: '6-8', emoji: '🧮', skills: ['Order of operations', 'Exponents and roots', 'Two-step equations', 'Evaluate expressions'] },
  { id: 'geometry', name: 'Geometry', grades: 'Grades 8-12', minBand: '6-8', emoji: '📐', skills: ['Area and perimeter', 'Angles', 'Pythagorean theorem', 'Volume', 'Circles'] },
  { id: 'algebra', name: 'Algebra', grades: 'Grades 9-12', minBand: '9-12', emoji: '📈', skills: ['Multi-step equations', 'Slope', 'Systems of equations', 'Factoring', 'Function values'] },
]

export const coursesFor = (band: GradeBand) => MATH_COURSES.filter(c => bandAtLeast(band, c.minBand))

// Every skill a learner at this band can see: core skills plus open courses.
export function skillsFor(band: GradeBand): string[] {
  return [...MATH_SKILLS[band], ...coursesFor(band).flatMap(c => c.skills)]
}

export function makeProblem(band: GradeBand, theme?: Theme, skill?: string): MathProblem {
  const s = skill ?? pick(skillsFor(band))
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
    case 'Percent change': {
      const base = pick([20, 40, 80, 100, 200]), p = pick([10, 25, 50]), up = Math.random() < 0.5
      const change = (base * p) / 100
      return {
        prompt: `${base} ${up ? 'up' : 'down'} ${p}% = ?`, answer: up ? base + change : base - change, skill: s,
        story: theme ? `${theme.hero} had ${base} fans. That number went ${up ? 'up' : 'down'} by ${p}%. How many fans now?` : undefined,
        visual: { kind: 'none' },
        steps: [`Find ${p}% of ${base}: ${change}.`, up ? `Add it on: ${base} + ${change}.` : `Take it away: ${base} − ${change}.`],
      }
    }
    case 'Mean and median': {
      const n = pick([3, 5]), mean = rand(4, 15)
      let nums: number[] = []
      do {
        nums = Array.from({ length: n - 1 }, () => mean + rand(-4, 4))
        nums.push(mean * n - nums.reduce((a, b) => a + b, 0))
      } while (nums[n - 1] < 0 || nums[n - 1] > mean + 12)
      if (Math.random() < 0.5) {
        return {
          prompt: `Mean of ${nums.join(', ')} = ?`, answer: mean, skill: s,
          story: theme ? `${theme.hero} scored ${nums.join(', ')} in ${n} rounds. What is the mean (average) score?` : undefined,
          visual: { kind: 'none' },
          steps: [`Add them all: ${nums.join(' + ')} = ${mean * n}.`, `Divide by how many numbers there are: ${mean * n} ÷ ${n}.`],
        }
      }
      const sorted = [...nums].sort((a, b) => a - b)
      return {
        prompt: `Median of ${nums.join(', ')} = ?`, answer: sorted[(n - 1) / 2], skill: s,
        visual: { kind: 'none' },
        steps: [`Put them in order: ${sorted.join(', ')}.`, `The median is the middle number.`],
      }
    }
    case 'Order of operations': {
      const a = rand(2, 9), b = rand(2, 6), c = rand(2, 6), d = rand(1, 9)
      if (Math.random() < 0.5) {
        return {
          prompt: `${a} + ${b} × ${c} = ?`, answer: a + b * c, skill: s, visual: { kind: 'none' },
          steps: ['Multiply before you add.', `${b} × ${c} = ${b * c}. Then ${a} + ${b * c}.`],
        }
      }
      return {
        prompt: `(${a} + ${d}) × ${b} − ${c} = ?`, answer: (a + d) * b - c, skill: s, visual: { kind: 'none' },
        steps: ['Parentheses first.', `${a} + ${d} = ${a + d}. Then ${a + d} × ${b} = ${(a + d) * b}. Then subtract ${c}.`],
      }
    }
    case 'Exponents and roots': {
      if (Math.random() < 0.5) {
        const b = rand(2, 6), e = b <= 3 ? rand(2, 4) : 2
        return {
          prompt: `${b}${sup(e)} = ?`, answer: b ** e, skill: s, visual: { kind: 'none' },
          steps: [`${b}${sup(e)} means ${b} times itself ${e} times.`, Array.from({ length: e }, () => b).join(' × ')],
        }
      }
      const r = rand(2, 15)
      return {
        prompt: `√${r * r} = ?`, answer: r, skill: s, visual: { kind: 'none' },
        steps: [`What number times itself makes ${r * r}?`, `Try nearby squares: ${r - 1} × ${r - 1} = ${(r - 1) ** 2}, ${r + 1} × ${r + 1} = ${(r + 1) ** 2}.`],
      }
    }
    case 'Two-step equations': {
      const x = rand(1, 12), a = rand(2, 9), b = rand(1, 20)
      return {
        prompt: `${a}x + ${b} = ${a * x + b}`, answer: x, skill: s,
        visual: { kind: 'balance', left: `${a}x + ${b}`, right: `${a * x + b}` },
        story: theme ? `${theme.hero} buys ${a} packs of ${theme.things[0]} and pays a ${b} dollar fee. The total is ${a * x + b} dollars. How much is one pack?` : undefined,
        steps: [`Undo the adding first: subtract ${b} from both sides. ${a}x = ${a * x}.`, `Then divide both sides by ${a}.`],
      }
    }
    case 'Evaluate expressions': {
      const x = rand(-5, 8), a = rand(2, 7), b = rand(1, 12)
      const xs = x < 0 ? `(${x})` : `${x}`
      return {
        prompt: `If x = ${x}, ${a}x − ${b} = ?`, answer: a * x - b, skill: s, visual: { kind: 'none' },
        steps: [`Swap x for ${x}: ${a} × ${xs} − ${b}.`, `${a} × ${xs} = ${a * x}. Then subtract ${b}.`],
      }
    }
    case 'Area and perimeter': {
      const kind = pick(['rect-area', 'rect-perim', 'tri-area'] as const)
      if (kind === 'tri-area') {
        const base = 2 * rand(2, 9), h = rand(2, 10)
        return {
          prompt: `Triangle: base ${base}, height ${h}. Area = ?`, answer: (base * h) / 2, skill: s,
          visual: { kind: 'shape', shape: 'triangle', labels: [`${base}`, `${h}`] },
          steps: ['Area of a triangle is half of base times height.', `${base} × ${h} = ${base * h}. Half of that is ${(base * h) / 2}.`],
        }
      }
      const w = rand(2, 12), h = rand(2, 12)
      const area = kind === 'rect-area'
      return {
        prompt: `Rectangle ${w} by ${h}. ${area ? 'Area' : 'Perimeter'} = ?`, answer: area ? w * h : 2 * (w + h), skill: s,
        story: theme ? `${theme.hero}'s training mat is ${w} feet by ${h} feet. What is its ${area ? 'area' : 'perimeter'}?` : undefined,
        visual: { kind: 'shape', shape: 'rect', labels: [`${w}`, `${h}`] },
        steps: area
          ? ['Area is how many squares fit inside: length times width.', `${w} × ${h}.`]
          : ['Perimeter is the distance all the way around.', `${w} + ${h} + ${w} + ${h}.`],
      }
    }
    case 'Angles': {
      if (Math.random() < 0.5) {
        const a = rand(30, 90), b = rand(20, 150 - a)
        return {
          prompt: `Triangle angles: ${a}°, ${b}°, ?°`, answer: 180 - a - b, skill: s,
          visual: { kind: 'shape', shape: 'triangle', labels: [`${a}°`, `${b}°`, '?'] },
          steps: ['The angles in a triangle always add up to 180°.', `180 − ${a} − ${b}.`],
        }
      }
      const a = rand(20, 160)
      return {
        prompt: `Angles on a straight line: ${a}° + ?° = 180°`, answer: 180 - a, skill: s, visual: { kind: 'none' },
        steps: ['Angles on a straight line add up to 180°. They are called supplementary.', `180 − ${a}.`],
      }
    }
    case 'Pythagorean theorem': {
      const [p, q, r] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25]] as const)
      return {
        prompt: `Right triangle legs ${p} and ${q}. Long side = ?`, answer: r, skill: s,
        visual: { kind: 'shape', shape: 'right', labels: [`${p}`, `${q}`, '?'] },
        steps: ['a² + b² = c². The long side is c.', `${p}² + ${q}² = ${p * p} + ${q * q} = ${r * r}. What number squared is ${r * r}?`],
      }
    }
    case 'Volume': {
      const l = rand(2, 10), w = rand(2, 8), h = rand(2, 6)
      return {
        prompt: `Box ${l} × ${w} × ${h}. Volume = ?`, answer: l * w * h, skill: s,
        story: theme ? `${theme.hero}'s gear box is ${l} by ${w} by ${h} inches. How many cubic inches does it hold?` : undefined,
        visual: { kind: 'shape', shape: 'box', labels: [`${l}`, `${w}`, `${h}`] },
        steps: ['Volume is length times width times height.', `${l} × ${w} = ${l * w}. Then × ${h}.`],
      }
    }
    case 'Circles': {
      const r = rand(2, 10)
      const area = Math.random() < 0.5
      return {
        prompt: `Circle radius ${r}. ${area ? 'Area' : 'Circumference'} = ?π`, answer: area ? r * r : 2 * r, skill: s,
        visual: { kind: 'shape', shape: 'circle', labels: [`${r}`] },
        steps: area
          ? ['Area of a circle is π times radius squared.', `${r}² = ${r * r}, so the area is ${r * r}π. Type ${r * r}.`]
          : ['Circumference is 2 times π times radius.', `2 × ${r} = ${2 * r}, so it is ${2 * r}π. Type ${2 * r}.`],
      }
    }
    case 'Multi-step equations': {
      const x = rand(-6, 10), a = rand(3, 9), c = rand(1, a - 1), b = rand(-10, 10)
      const d = a * x + b - c * x
      return {
        prompt: `${a}x ${signed(b)} = ${c}x ${signed(d)}`, answer: x, skill: s,
        visual: { kind: 'balance', left: `${a}x ${signed(b)}`, right: `${c}x ${signed(d)}` },
        steps: [
          `Get x on one side: subtract ${c}x from both sides. ${a - c}x ${signed(b)} = ${d}.`,
          `Move the number: ${a - c}x = ${d - b}.`,
          `Divide by ${a - c}.`,
        ],
      }
    }
    case 'Slope': {
      const m = pick([-3, -2, -1, 1, 2, 3, 4]), x1 = rand(-4, 3), y1 = rand(-4, 4), dx = rand(1, 3)
      const x2 = x1 + dx, y2 = y1 + m * dx
      return {
        prompt: `Slope from (${x1}, ${y1}) to (${x2}, ${y2}) = ?`, answer: m, skill: s,
        visual: { kind: 'grid', points: [[x1, y1], [x2, y2]] },
        steps: ['Slope is rise over run: change in y divided by change in x.', `Rise: ${y2} − ${paren(y1)} = ${y2 - y1}. Run: ${x2} − ${paren(x1)} = ${dx}.`, `${y2 - y1} ÷ ${dx}.`],
      }
    }
    case 'Systems of equations': {
      const x = rand(1, 9), y = rand(1, 9)
      return {
        prompt: `x + y = ${x + y} and x − y = ${x - y}. x = ?`, answer: x, skill: s, visual: { kind: 'none' },
        story: theme ? `${theme.hero} and a sidekick have ${x + y} ${theme.things[0]} together. ${theme.hero} has ${x - y} more than the sidekick. How many does ${theme.hero} have?` : undefined,
        steps: ['Add the two equations. The y parts cancel out.', `2x = ${x + y} + ${paren(x - y)} = ${2 * x}.`, 'Divide by 2.'],
      }
    }
    case 'Factoring': {
      const p = rand(1, 9), q = rand(1, 9)
      return {
        prompt: `x² + ${p + q}x + ${p * q} = (x + ${p})(x + ?)`, answer: q, skill: s, visual: { kind: 'none' },
        steps: [`Find two numbers that multiply to ${p * q} and add to ${p + q}.`, `One is ${p}. ${p * q} ÷ ${p} = ?`],
      }
    }
    case 'Function values': {
      const a = rand(-4, 5) || 2, b = rand(-9, 9), k = rand(-4, 6)
      const f = `${a === 1 ? '' : a === -1 ? '-' : a}x ${signed(b)}`
      return {
        prompt: `f(x) = ${f}. f(${k}) = ?`, answer: a * k + b, skill: s, visual: { kind: 'none' },
        steps: [`Put ${k} in for x: ${a} × ${paren(k)} ${signed(b)}.`, `${a} × ${paren(k)} = ${a * k}. Then ${signed(b)}.`],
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

function sup(n: number) {
  return String(n).split('').map(d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]).join('')
}
function signed(n: number) {
  return n < 0 ? `− ${-n}` : `+ ${n}`
}
function paren(n: number) {
  return n < 0 ? `(${n})` : `${n}`
}

// Turns a math prompt into words a speech voice reads well.
export function speakMath(prompt: string): string {
  return prompt
    .replaceAll('×', ' times ').replaceAll('÷', ' divided by ').replaceAll('−', ' minus ')
    .replaceAll(' : ', ' to ').replaceAll('= ?π', 'equals what, times pi?').replaceAll('= ?', 'equals what?')
    .replaceAll('?°', 'what angle').replaceAll('°', ' degrees').replaceAll('√', 'the square root of ')
    .replaceAll('x²', 'x squared').replaceAll('²', ' squared').replaceAll('³', ' cubed').replaceAll('⁴', ' to the fourth')
    .replaceAll('f(', 'f of (').replace(/\s+/g, ' ').trim()
}
