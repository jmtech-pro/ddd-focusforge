import { describe, expect, it } from 'vitest'
import { MAZES, openCells } from '../games/MazeMuncher'

describe('maze muncher mazes', () => {
  it('are rectangular and every open cell can be reached', () => {
    for (const m of MAZES) {
      expect(new Set(m.map(r => r.length)).size).toBe(1)
      const open = openCells(m)
      const seen = new Set([open[0].join(',')])
      const queue = [open[0]]
      while (queue.length) {
        const [r, c] = queue.shift()!
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const k = `${r + dr},${c + dc}`
          if (m[r + dr]?.[c + dc] === '.' && !seen.has(k)) { seen.add(k); queue.push([r + dr, c + dc]) }
        }
      }
      expect(seen.size).toBe(open.length)
    }
  })
})
