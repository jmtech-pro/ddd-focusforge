import { describe, expect, it } from 'vitest'
import { LESSONS, lessonItems, themedItems } from '../content/words'
import { THEMES } from '../content/themes'
import { MATH_COURSES, MATH_SKILLS, makeProblem, skillsFor, speakMath } from '../content/math'
import { SUBJECTS, quizzesFor } from '../content/subjects'
import { PROMPTS } from '../content/writing'
import { GRADE_BANDS, bandAtLeast } from '../lib/settings'
import { beltFor, BELTS } from '../lib/progress'
import { parseSpokenNumber } from '../lib/speech'

describe('reading content', () => {
  it('lesson items rebuild their word from tiles, and extras never duplicate a tile', () => {
    for (const band of Object.values(LESSONS)) for (const l of band) {
      for (const it of lessonItems(l, 10)) {
        expect(it.tiles.join('')).toBe(it.word)
        for (const e of it.extras) expect(it.tiles).not.toContain(e)
      }
    }
  })
  it('themed items work for every theme', () => {
    for (const t of THEMES) for (const it of themedItems(t.id, 20)) {
      expect(it.tiles.join('')).toBe(it.word)
      expect(it.tiles.length).toBeGreaterThan(0)
    }
  })
})

describe('math content', () => {
  it('every skill produces whole-number answers with steps', () => {
    for (const [band, skills] of Object.entries(MATH_SKILLS)) for (const s of skills) {
      for (let i = 0; i < 200; i++) {
        const p = makeProblem(band as never, THEMES[i % THEMES.length], s)
        expect(Number.isInteger(p.answer)).toBe(true)
        expect(p.steps.length).toBeGreaterThan(0)
        expect(p.skill).toBe(s)
      }
    }
  })
})

describe('math courses and 9-12', () => {
  it('every course skill gives whole-number answers, steps and speakable prompts', () => {
    for (const c of MATH_COURSES) for (const s of c.skills) {
      for (let i = 0; i < 300; i++) {
        const p = makeProblem(c.minBand, THEMES[i % THEMES.length], s)
        expect(Number.isInteger(p.answer), `${s}: ${p.prompt}`).toBe(true)
        expect(p.steps.length).toBeGreaterThan(0)
        expect(p.skill).toBe(s)
        expect(speakMath(p.prompt)).not.toMatch(/[×÷−√²°]/)
      }
    }
  })
  it('courses open at the right grades', () => {
    expect(skillsFor('K-2')).not.toContain('Slope')
    expect(skillsFor('6-8')).toContain('Pythagorean theorem')
    expect(skillsFor('6-8')).not.toContain('Slope')
    expect(skillsFor('9-12')).toContain('Slope')
  })
  it('math answers make sense', () => {
    for (let i = 0; i < 300; i++) {
      const m = makeProblem('9-12', undefined, 'Mean and median')
      expect(m.answer).toBeGreaterThanOrEqual(0)
      const g = makeProblem('6-8', undefined, 'Angles')
      expect(g.answer).toBeGreaterThan(0)
    }
  })
})

describe('explore subjects', () => {
  it('has lessons for every band a subject is open to', () => {
    for (const s of SUBJECTS) for (const band of GRADE_BANDS) {
      if (!bandAtLeast(band, s.minBand)) continue
      expect(quizzesFor(s, band).length, `${s.name} ${band}`).toBeGreaterThan(0)
    }
  })
  it('every question has 3 or 4 different choices', () => {
    for (const s of SUBJECTS) for (const qs of Object.values(s.quizzes)) for (const quiz of qs ?? []) {
      expect(quiz.questions.length).toBeGreaterThanOrEqual(5)
      for (const q of quiz.questions) {
        expect(q.choices.length).toBeGreaterThanOrEqual(3)
        expect(q.choices.length).toBeLessThanOrEqual(4)
        expect(new Set(q.choices).size).toBe(q.choices.length)
        expect(q.explain.length).toBeGreaterThan(10)
      }
    }
  })
  it('includes the requested subjects at the requested grades', () => {
    const open = (id: string) => SUBJECTS.find(s => s.id === id)!.minBand
    expect(open('social')).toBe('K-2')
    expect(open('science')).toBe('K-2')
    expect(open('arts')).toBe('K-2')
    expect(open('coding')).toBe('3-5')
    expect(open('life')).toBe('6-8')
    expect(open('focus')).toBe('6-8')
    expect(open('civics')).toBe('9-12')
  })
  it('has writing prompts and reading lessons for every band', () => {
    for (const band of GRADE_BANDS) {
      expect(PROMPTS[band].length).toBeGreaterThan(0)
      expect(LESSONS[band].length).toBeGreaterThan(0)
    }
  })
})

describe('belts', () => {
  it('advances a stripe every 10 and a belt every 5 stripes, capping at black', () => {
    expect(beltFor(0)).toMatchObject({ beltIndex: 0, stripes: 0 })
    expect(beltFor(10)).toMatchObject({ beltIndex: 0, stripes: 1 })
    expect(beltFor(49)).toMatchObject({ beltIndex: 0, stripes: 4 })
    expect(beltFor(50)).toMatchObject({ beltIndex: 1, stripes: 0 })
    expect(beltFor(100000)).toMatchObject({ beltIndex: BELTS.length - 1, stripes: 4 })
  })
})

describe('spoken numbers', () => {
  it.each([
    ['42', 42], ['forty two', 42], ['negative seven', -7], ['minus 3', -3], ['one hundred twenty', 120], ['eight', 8], ['banana', null],
  ])('%s -> %s', (text, n) => expect(parseSpokenNumber(text)).toBe(n))
})
