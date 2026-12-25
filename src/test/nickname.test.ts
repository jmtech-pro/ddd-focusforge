import { describe, expect, it } from 'vitest'
import { nicknameProblem } from '../../functions/_lib/forum'

describe('forum nicknames', () => {
  it('accepts fun nicknames', () => {
    for (const n of ['Phonics Fan 7', 'reading_rocket', 'MathCoach', 'Sound Sleuth 42']) expect(nicknameProblem(n)).toBeNull()
  })
  it('blocks real-name patterns, titles, emails, admin look-alikes and rude words', () => {
    for (const n of ['Jane Smith', 'Mrs. Smith', 'Mr Jones', 'a@b.com', 'FocusForge Admin', 'admin1', 'ab', '12345', 'x'.repeat(21)]) expect(nicknameProblem(n)).not.toBeNull()
  })
})
