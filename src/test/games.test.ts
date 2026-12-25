import { describe, expect, it } from 'vitest'
import { blasterWaves } from '../content/games'
import { GRADE_BANDS } from '../lib/settings'

describe('rocket game waves', () => {
  it('makes 10 waves for every grade, each with the target among unique choices', () => {
    for (const band of GRADE_BANDS) {
      const waves = blasterWaves(band, 10, band === 'K-2' ? 3 : 4)
      expect(waves).toHaveLength(10)
      for (const w of waves) {
        expect(w.words).toContain(w.target)
        expect(new Set(w.words).size).toBe(w.words.length)
      }
      for (let i = 1; i < waves.length; i++) expect(waves[i].target).not.toBe(waves[i - 1].target)
    }
  })
})

import { mathWaves, nearbyAnswers } from '../content/games'
describe('number rocket waves', () => {
  it('has the answer among unique, close choices for every grade', () => {
    for (const band of GRADE_BANDS) {
      const waves = mathWaves(band, 10, 4)
      expect(waves.length).toBeGreaterThanOrEqual(8)
      for (const w of waves) {
        expect(w.words).toContain(w.target)
        expect(new Set(w.words).size).toBe(4)
        expect(w.show).toBeTruthy()
      }
    }
  })
  it('never offers negative choices for a positive answer', () => {
    for (let i = 0; i < 50; i++) expect(nearbyAnswers(1, 4).every(n => n >= 0)).toBe(true)
  })
})
