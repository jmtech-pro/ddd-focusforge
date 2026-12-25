import { describe, expect, it } from 'vitest'
import { blasterWaves } from '../content/games'
import { GRADE_BANDS } from '../lib/settings'

describe('word blaster waves', () => {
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
