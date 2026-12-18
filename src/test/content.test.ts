import { describe, expect, it } from 'vitest'
import { LESSONS, lessonItems, themedItems } from '../content/words'
import { THEMES } from '../content/themes'
import { MATH_SKILLS, makeProblem } from '../content/math'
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
