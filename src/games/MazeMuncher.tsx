import { useCallback, useEffect, useRef, useState } from 'react'
import { useStore } from '../lib/store'
import { speak, stopSpeaking } from '../lib/speech'
import { addSession, recordAnswer } from '../lib/progress'
import { LESSONS, lessonItems, tileSpeech, type WordItem } from '../content/words'
import { cheer } from '../components/feedback'
import { GameDone, GameIntro, prefersReducedMotion, type Speed } from './common'

// Maze Muncher: an original maze game. Hear a word, then run through the maze and munch its
// sound tiles in order to spell it. Gobble stars for points and keep away from the fog clouds.
export const MAZES = [
  [
    '###########',
    '#.........#',
    '#.##.#.##.#',
    '#.#..#..#.#',
    '#.#.###.#.#',
    '#.........#',
    '###.#.#.###',
    '#...#.#...#',
    '#.###.###.#',
    '#.........#',
    '#.##.#.##.#',
    '#....#....#',
    '###########',
  ],
  [
    '###########',
    '#....#....#',
    '#.##.#.##.#',
    '#.........#',
    '#.#.###.#.#',
    '#.#..#..#.#',
    '#.##.#.##.#',
    '#.........#',
    '#.###.###.#',
    '#...#.#...#',
    '###.#.#.###',
    '#.........#',
    '###########',
  ],
]
const WORDS = 5
const STEP: Record<Speed, number> = { slow: 300, medium: 220, fast: 160 } // ms per cell for the muncher
const CLOUD_SLOW = 1.7 // clouds move this many times slower

type Dir = 'up' | 'down' | 'left' | 'right'
const DELTA: Record<Dir, [number, number]> = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] }
const OPP: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' }
type Cell = [number, number]
interface Piece { tile: string; at: Cell; id: number }

const isOpen = (maze: string[], [r, c]: Cell) => maze[r]?.[c] === '.'
const key = ([r, c]: Cell) => `${r},${c}`
const shuffle = <T,>(a: T[]) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]] } return r }

export function openCells(maze: string[]): Cell[] {
  const out: Cell[] = []
  maze.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === '.') out.push([r, c]) }))
  return out
}

function pickWords(band: keyof typeof LESSONS): WordItem[] {
  const lessons = shuffle(LESSONS[band])
  const out: WordItem[] = []
  for (let i = 0; out.length < WORDS && i < 40; i++) {
    const [item] = lessonItems(lessons[i % lessons.length], 1)
    if (item && !out.some(o => o.word === item.word) && item.tiles.length <= 6) out.push(item)
  }
  return out
}

export function MazeMuncher({ onBack }: { onBack: () => void }) {
  const [run, setRun] = useState<{ speed: Speed; key: number } | null>(null)
  if (!run) {
    return (
      <GameIntro
        title="🟣 Maze Muncher"
        subjects={['reading']}
        how={[
          <>Listen for the word. Then munch its sound tiles <strong>in order</strong> to spell it.</>,
          <>🕹️ Use the arrow buttons, the arrow keys, or swipe on the maze.</>,
          <>⭐ Gobble stars for points. ☁️ Fog clouds send you back to the start, but you keep your tiles.</>,
        ]}
        onStart={o => setRun({ speed: o.speed, key: Date.now() })}
        onBack={onBack}
      />
    )
  }
  return <MazeGame key={run.key} speed={run.speed} onAgain={() => setRun(null)} onBack={onBack} />
}

function MazeGame({ speed, onAgain, onBack }: { speed: Speed; onAgain: () => void; onBack: () => void }) {
  const { settings, updateProgress } = useStore()
  const [words] = useState(() => pickWords(settings.gradeBand))
  const [maze] = useState(() => MAZES[Math.floor(Math.random() * MAZES.length)])
  const [start] = useState<Cell>(() => {
    const cells = openCells(maze)
    return cells.reduce((best, c) => (Math.abs(c[0] - (maze.length - 2)) * 3 + Math.abs(c[1] - 5) < Math.abs(best[0] - (maze.length - 2)) * 3 + Math.abs(best[1] - 5) ? c : best), cells[0])
  })
  const [wordIndex, setWordIndex] = useState(0)
  const [got, setGot] = useState(0)
  const [pieces, setPieces] = useState<Piece[]>([])
  const [stars, setStars] = useState<Set<string>>(new Set())
  const [pos, setPos] = useState<Cell>(start)
  const [clouds, setClouds] = useState<{ at: Cell; dir: Dir }[]>([])
  const [score, setScore] = useState(0)
  const [misses, setMisses] = useState(0)
  const [firstTry, setFirstTry] = useState(0)
  const [hold, setHold] = useState(true)
  const [paused, setPaused] = useState(false)
  const [done, setDone] = useState(false)
  const [flash, setFlash] = useState<string | null>(null)
  const dir = useRef<Dir | null>(null)
  const want = useRef<Dir | null>(null)
  const started = useRef(Date.now())
  const wordStart = useRef(Date.now())
  const word = words[wordIndex]

  const say = useCallback((text: string, then?: () => void) => {
    setHold(true)
    let finished = false
    const end = () => { if (finished) return; finished = true; setHold(false); then?.() }
    speak(text, settings.speechRate, undefined, end)
    setTimeout(end, 2600 + text.length * 70)
  }, [settings.speechRate])

  // Set up each word: tiles and a couple of extras around the maze, fresh stars, clouds in the corners.
  useEffect(() => {
    if (!word) return
    const far = shuffle(openCells(maze).filter(c => Math.abs(c[0] - start[0]) + Math.abs(c[1] - start[1]) > 4))
    const tiles = [...word.tiles, ...word.extras.slice(0, 2)]
    setPieces(tiles.map((tile, i) => ({ tile, at: far[i], id: i })))
    setStars(new Set(openCells(maze).map(key).filter(k => k !== key(start))))
    setPos(start)
    setClouds([{ at: [1, 1], dir: 'right' }, { at: [1, maze[0].length - 2], dir: 'left' }])
    setGot(0)
    setMisses(0)
    dir.current = null
    want.current = null
    wordStart.current = Date.now()
    const t = setTimeout(() => say(`Spell: ${word.word}`), 300)
    return () => clearTimeout(t)
  }, [wordIndex, word, maze, start, say])

  const running = !hold && !paused && !done

  // Muncher movement: keeps going in a direction until a wall, turns when it can.
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => {
      setPos(p => {
        if (want.current && isOpen(maze, [p[0] + DELTA[want.current][0], p[1] + DELTA[want.current][1]])) dir.current = want.current
        if (!dir.current) return p
        const n: Cell = [p[0] + DELTA[dir.current][0], p[1] + DELTA[dir.current][1]]
        return isOpen(maze, n) ? n : p
      })
    }, STEP[speed])
    return () => clearInterval(t)
  }, [running, maze, speed])

  // Fog clouds wander and pick a new way at junctions.
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => {
      setClouds(cs => cs.map(cl => {
        const opts = (Object.keys(DELTA) as Dir[]).filter(d => d !== OPP[cl.dir] && isOpen(maze, [cl.at[0] + DELTA[d][0], cl.at[1] + DELTA[d][1]]))
        const d = opts.length ? (opts.includes(cl.dir) && Math.random() < 0.6 ? cl.dir : opts[Math.floor(Math.random() * opts.length)]) : OPP[cl.dir]
        return { at: [cl.at[0] + DELTA[d][0], cl.at[1] + DELTA[d][1]] as Cell, dir: d }
      }))
    }, STEP[speed] * CLOUD_SLOW)
    return () => clearInterval(t)
  }, [running, maze, speed])

  // What happens on the muncher's cell: stars, tiles, clouds.
  useEffect(() => {
    if (!word || hold) return
    const k = key(pos)
    if (stars.has(k)) {
      setStars(s => { const n = new Set(s); n.delete(k); return n })
      setScore(s => s + 1)
    }
    if (clouds.some(c => key(c.at) === k)) {
      dir.current = null; want.current = null
      setPos(start)
      say('Oops, a fog cloud! Back to the start. You keep your tiles.')
      return
    }
    const piece = pieces.find(p => key(p.at) === k)
    if (!piece) return
    const needed = word.tiles[got]
    if (piece.tile === needed) {
      const nextGot = got + 1
      setPieces(ps => ps.filter(p => p.id !== piece.id))
      setGot(nextGot)
      setScore(s => s + 10)
      if (nextGot >= word.tiles.length) {
        const first = misses === 0
        if (first) setFirstTry(n => n + 1)
        setScore(s => s + (first ? 20 : 10))
        updateProgress(p => recordAnswer(p, 'reading', word.skill, true, misses >= 2, (Date.now() - wordStart.current) / 1000))
        say(`${cheer()} You spelled ${word.word}!`, () => {
          if (wordIndex + 1 >= words.length) {
            setDone(true)
            updateProgress(p => addSession(p, { date: new Date().toISOString(), mode: 'practice', area: 'reading', minutes: (Date.now() - started.current) / 60000, correct: firstTry + (first ? 1 : 0) }))
          } else setWordIndex(i => i + 1)
        })
      } else {
        speak(tileSpeech(piece.tile), settings.speechRate)
      }
    } else {
      setMisses(m => m + 1)
      setFlash(piece.tile)
      setTimeout(() => setFlash(null), 700)
      // Bounce back one step so the muncher doesn't sit on the wrong tile.
      if (dir.current) { const d = OPP[dir.current]; setPos(p => [p[0] + DELTA[d][0], p[1] + DELTA[d][1]]); dir.current = null }
      say(`That's ${tileSpeech(piece.tile)}. Listen: ${word.word}`)
    }
    // Only react when the muncher or clouds move.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pos, clouds])

  // Keyboard and swipe controls.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const map: Record<string, Dir> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' }
      const d = map[e.key]
      if (d) { want.current = d; e.preventDefault() }
    }
    const onVis = () => { if (document.hidden) setPaused(true) }
    window.addEventListener('keydown', onKey)
    document.addEventListener('visibilitychange', onVis)
    return () => { window.removeEventListener('keydown', onKey); document.removeEventListener('visibilitychange', onVis); stopSpeaking() }
  }, [])
  const swipe = useRef<{ x: number; y: number } | null>(null)

  if (done) return <GameDone title="Maze cleared! 🟣" score={score} firstTry={firstTry} total={words.length} noun="words" onAgain={onAgain} onBack={onBack} />
  if (!word) return <div className="card"><p>Nothing to play for this grade yet.</p><button className="btn" onClick={onAgain}>Back</button></div>

  const rows = maze.length, cols = maze[0].length
  const nextTile = word.tiles[got]
  const showHint = misses >= 2 || Date.now() - wordStart.current > 40_000
  const reduced = prefersReducedMotion()
  const cellPct = (r: number, c: number) => ({ top: `${(r / rows) * 100}%`, left: `${(c / cols) * 100}%`, width: `${100 / cols}%`, height: `${100 / rows}%` })
  const moveStyle = (r: number, c: number, ms: number) => ({ ...cellPct(r, c), transition: reduced ? 'none' : `top ${ms}ms linear, left ${ms}ms linear` })

  return (
    <div className="blaster">
      <div className="blaster-bar">
        <span>🔤 {wordIndex + 1} / {words.length}</span>
        <span className="maze-slots" aria-label={`Spelled so far: ${word.tiles.slice(0, got).join('')}`}>
          {word.tiles.map((t, i) => <span key={i} className={i < got ? 'slot got' : 'slot'}>{i < got ? t : '_'}</span>)}
        </span>
        <span>⭐ {score}</span>
      </div>
      <div
        className={`maze${paused ? ' is-paused' : ''}`}
        style={{ aspectRatio: `${cols} / ${rows}` }}
        onPointerDown={e => { swipe.current = { x: e.clientX, y: e.clientY } }}
        onPointerUp={e => {
          if (!swipe.current) return
          const dx = e.clientX - swipe.current.x, dy = e.clientY - swipe.current.y
          swipe.current = null
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return
          want.current = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')
        }}
        role="application"
        aria-label="Maze Muncher maze"
      >
        {maze.map((row, r) => [...row].map((ch, c) => ch === '#' && <div key={`w${r}-${c}`} className="maze-wall" style={cellPct(r, c)} />))}
        {[...stars].map(k => { const [r, c] = k.split(',').map(Number); return <div key={`s${k}`} className="maze-star" style={cellPct(r, c)} /> })}
        {pieces.map(p => (
          <div key={`p${wordIndex}-${p.id}`} className={`maze-tile${flash === p.tile ? ' wrong' : ''}${showHint && p.tile === nextTile ? ' hint' : ''}`} style={cellPct(p.at[0], p.at[1])}>
            <span>{p.tile}</span>
          </div>
        ))}
        {clouds.map((cl, i) => <div key={`c${i}`} className="maze-cloud" style={moveStyle(cl.at[0], cl.at[1], STEP[speed] * CLOUD_SLOW)} aria-hidden="true">☁️</div>)}
        <div className={`maze-muncher dir-${dir.current ?? 'right'}`} style={moveStyle(pos[0], pos[1], STEP[speed])} aria-label="You" />
        {paused && <div className="blaster-pause"><button className="btn primary big" onClick={() => setPaused(false)}>▶ Keep going</button></div>}
      </div>
      <div className="dpad" aria-label="Direction buttons">
        <button className="btn" aria-label="Up" onClick={() => { want.current = 'up' }}>▲</button>
        <div className="dpad-mid">
          <button className="btn" aria-label="Left" onClick={() => { want.current = 'left' }}>◀</button>
          <button className="btn" aria-label="Down" onClick={() => { want.current = 'down' }}>▼</button>
          <button className="btn" aria-label="Right" onClick={() => { want.current = 'right' }}>▶</button>
        </div>
      </div>
      <div className="blaster-controls row wrap">
        <button className="btn primary" onClick={() => say(`Spell: ${word.word}`)}>🔊 Hear it again</button>
        <button className="btn ghost" onClick={() => setPaused(p => !p)}>{paused ? '▶ Resume' : '⏸ Pause'}</button>
        <button className="btn ghost" onClick={() => { stopSpeaking(); onAgain() }}>Quit</button>
      </div>
    </div>
  )
}
