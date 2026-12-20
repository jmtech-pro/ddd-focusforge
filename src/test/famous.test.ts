import { describe, expect, it } from 'vitest'
import { FAMOUS, FIELDS, matchHeard, sentences } from '../content/famous'

describe('dyslexic superstars', () => {
  it('has 20 people with unique ids and short stories', () => {
    expect(FAMOUS).toHaveLength(20)
    expect(new Set(FAMOUS.map(p => p.id)).size).toBe(20)
    for (const p of FAMOUS) {
      expect(sentences(p.story).length).toBeGreaterThanOrEqual(3)
      expect(sentences(p.story).join(' ')).toBe(p.story)
    }
  })
  it('covers technology, AI and culinary', () => {
    for (const f of ['Technology', 'AI', 'Culinary'] as const) expect(FIELDS).toContain(f)
  })
  it('matches heard words leniently', () => {
    expect(matchHeard('He won in 2009.', 'he won in 2009')).toEqual([true, true, true, true])
    expect(matchHeard('She was seventeen years old.', 'she was 17 old')).toEqual([true, true, true, false, true])
  })
})
