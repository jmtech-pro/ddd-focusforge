import { useCallback, useEffect, useRef, useState } from 'react'
import { useStore } from '../lib/store'
import { speak, stopSpeaking } from '../lib/speech'
import { addSession, recordAnswer } from '../lib/progress'
import { blasterWaves, type BlasterWave } from '../content/games'
import { cheer } from '../components/feedback'

type Speed = 'slow' | 'medium' | 'fast'
// Seconds for a word to fall from the top of the play area to the bottom.
const FALL_SECONDS: Record<Speed, number> = { slow: 26, medium: 17, fast: 11 }
const WAVES = 10

// Games hub. One game for now; more can be added as tiles here.
export function Games({ onHome }: { onHome: () => void }) {
  const [playing, setPlaying] = useState<Speed | null>(null)
  if (playing) return <WordBlaster speed={playing} onExit={() => setPlaying(null)} onHome={onHome} />
  return <BlasterIntro onStart={setPlaying} />
}

function BlasterIntro({ onStart }: { onStart: (s: Speed) => void }) {
  const [speed, setSpeed] = useState<Speed>('slow')
  return (
    <div className="card blaster-intro">
      <h2>🚀 Word Blaster</h2>
      <p>Listen for the word. Then tap that word to blast it before it lands!</p>
      <ul className="blaster-how">
        <li>🔊 Tap <strong>Hear it again</strong> any time.</li>
        <li>🎯 Tap the wrong word and you'll hear what it says. No lives lost.</li>
        <li>⏸️ Pause whenever you need a break.</li>
      </ul>
      <div className="seg" role="radiogroup" aria-label="Speed">
        {(['slow', 'medium', 'fast'] as Speed[]).map(s => (
          <button key={s} role="radio" aria-checked={speed === s} className={speed === s ? 'on' : ''} onClick={() => setSpeed(s)}>
            {s === 'slow' ? '🐢 Slow' : s === 'medium' ? '🐇 Medium' : '⚡ Fast'}
          </button>
        ))}
      </div>
      <button className="btn primary big" onClick={() => onStart(speed)}>Start blasting</button>
      <p className="sub small">Words match the grade level set in 🔒 Grown-ups.</p>
    </div>
  )
}

interface Shot { x: number; y: number; ok: boolean; id: number }

function WordBlaster({ speed, onExit, onHome }: { speed: Speed; onExit: () => void; onHome: () => void }) {
  const { settings, updateProgress } = useStore()
  const choices = settings.gradeBand === 'K-2' ? 3 : 4
  const [waves] = useState<BlasterWave[]>(() => blasterWaves(settings.gradeBand, WAVES, choices))
  const [index, setIndex] = useState(0)
  const [y, setY] = useState(0) // 0 to 100: how far the word row has fallen
  const [running, setRunning] = useState(false)
  const [paused, setPaused] = useState(false)
  const [hold, setHold] = useState(false) // stopped while the game is talking
  const [misses, setMisses] = useState(0)
  const [wrong, setWrong] = useState<string | null>(null)
  const [hit, setHit] = useState<string | null>(null)
  const [landed, setLanded] = useState(false)
  const [shot, setShot] = useState<Shot | null>(null)
  const [shipX, setShipX] = useState(50)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [firstTry, setFirstTry] = useState(0)
  const [done, setDone] = useState(false)
  const started = useRef(Date.now())
  const waveStart = useRef(Date.now())
  const shotId = useRef(0)
  const fieldRef = useRef<HTMLDivElement>(null)
  const [narrow, setNarrow] = useState(false)

  // On phones, 4 words don't fit side by side, so they fall in two staggered columns.
  useEffect(() => {
    const el = fieldRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setNarrow(el.clientWidth < 560))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const wave = waves[index]
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const fall = FALL_SECONDS[speed] * (reduced ? 1.4 : 1)
  const twoCols = narrow && (wave?.words.length ?? 0) > 2
  const lanes = wave ? wave.words.map((_, i) => (twoCols ? (i % 2 ? 73 : 27) : ((i + 0.5) / wave.words.length) * 100)) : []
  // Stagger the words so they don't move as one flat line (and don't overlap in two columns).
  const offset = (i: number) => (twoCols ? [0, 9, 18, 27][i % 4] : [0, 6, 2, 8][i % 4])

  const prompt = useCallback((w: BlasterWave, then?: () => void) => {
    speak(`Find: ${w.target}`, settings.speechRate, undefined, then)
  }, [settings.speechRate])

  // Start each wave: say the word, then let the words fall.
  useEffect(() => {
    if (!wave || done) return
    setY(0); setHold(false); setMisses(0); setWrong(null); setHit(null); setLanded(false); setRunning(false)
    waveStart.current = Date.now()
    let cancelled = false
    const t = setTimeout(() => prompt(wave, () => { if (!cancelled) setRunning(true) }), 350)
    // Speech can fail silently on some devices, so start falling anyway after a moment.
    const fallback = setTimeout(() => { if (!cancelled) setRunning(true) }, 3000)
    return () => { cancelled = true; clearTimeout(t); clearTimeout(fallback) }
  }, [index, wave, done, prompt])

  // Falling animation.
  useEffect(() => {
    if (!running || paused || hold || hit || landed) return
    let raf = 0
    let last = performance.now()
    const step = (now: number) => {
      const dt = (now - last) / 1000
      last = now
      setY(v => Math.min(100, v + (dt / fall) * 100))
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [running, paused, hold, hit, landed, fall])

  // Pause when the tab is hidden.
  useEffect(() => {
    const onVis = () => { if (document.hidden) setPaused(true) }
    document.addEventListener('visibilitychange', onVis)
    return () => { document.removeEventListener('visibilitychange', onVis); stopSpeaking() }
  }, [])

  const next = useCallback(() => {
    if (index + 1 >= waves.length) {
      setDone(true)
      updateProgress(p => addSession(p, { date: new Date().toISOString(), mode: 'practice', area: 'reading', minutes: (Date.now() - started.current) / 60000, correct: firstTry }))
    } else {
      setIndex(i => i + 1)
    }
  }, [index, waves.length, updateProgress, firstTry])

  // The word landed: show it and say it, then move on. No lives lost.
  useEffect(() => {
    if (y < 100 || landed || hit || !wave) return
    setLanded(true)
    setStreak(0)
    updateProgress(p => recordAnswer(p, 'reading', wave.skill, false, true, (Date.now() - waveStart.current) / 1000))
    speak(`This one was ${wave.target}.`, settings.speechRate, undefined, () => setTimeout(next, 600))
  }, [y, landed, hit, wave, next, updateProgress, settings.speechRate])

  const fire = (word: string, lane: number, wordY: number) => {
    if (!running || paused || hit || landed || !wave) return
    const ok = word === wave.target
    setShipX(lane)
    setShot({ x: lane, y: wordY, ok, id: ++shotId.current })
    setTimeout(() => setShot(s => (s && s.id === shotId.current ? null : s)), 260)
    if (ok) {
      setHit(word)
      const first = misses === 0
      setScore(s => s + (first ? 10 : 5) + Math.min(streak, 5))
      setStreak(s => s + 1)
      if (first) setFirstTry(n => n + 1)
      updateProgress(p => recordAnswer(p, 'reading', wave.skill, true, misses >= 2, (Date.now() - waveStart.current) / 1000))
      speak(cheer(), settings.speechRate, undefined, () => setTimeout(next, 350))
    } else {
      setMisses(m => m + 1)
      setStreak(0)
      setWrong(word)
      setTimeout(() => setWrong(w => (w === word ? null : w)), 600)
      setHold(true)
      speak(`That word is ${word}. Find: ${wave.target}`, settings.speechRate, undefined, () => setHold(false))
    }
  }

  if (done) {
    return (
      <div className="card done blaster-done">
        <h2>Mission complete! 🚀</h2>
        <p className="big-score">{score} points</p>
        <p>You blasted <strong>{firstTry}</strong> of {waves.length} words on the first try.</p>
        <div className="row wrap">
          <button className="btn primary" onClick={onExit}>Play again</button>
          <button className="btn ghost" onClick={onHome}>Home</button>
        </div>
      </div>
    )
  }

  if (!wave) return <div className="card"><p>No words for this grade yet.</p><button className="btn" onClick={onExit}>Back</button></div>

  const showHint = misses >= 2 || landed
  return (
    <div className="blaster">
      <div className="blaster-bar">
        <span>🎯 {index + 1} / {waves.length}</span>
        <span>⭐ {score}{streak >= 2 ? ` · 🔥 ${streak} in a row` : ''}</span>
      </div>
      <div ref={fieldRef} className={`blaster-field${paused ? ' is-paused' : ''}${twoCols ? ' two-cols' : ''}`} role="application" aria-label="Word Blaster play area">
        {wave.words.map((w, i) => {
          const wy = Math.min(100, y + offset(i))
          const cls = ['blaster-word', hit === w ? 'hit' : '', wrong === w ? 'wrong' : '', showHint && w === wave.target ? 'hint' : ''].join(' ')
          return (
            <button
              key={`${index}-${w}`}
              className={cls}
              style={{ left: `${lanes[i]}%`, top: `${wy * 0.78}%` }}
              onClick={() => fire(w, lanes[i], wy * 0.78)}
              disabled={!!hit || landed}
            >
              {hit === w ? '💥' : w}
            </button>
          )
        })}
        {shot && <div className={`blaster-beam${shot.ok ? ' ok' : ''}`} style={{ left: `${shot.x}%`, top: `calc(${shot.y}% + 2.4em)` }} />}
        <div className="blaster-ship" style={{ left: `${shipX}%` }} aria-hidden="true">🚀</div>
        <div className="blaster-ground" aria-hidden="true" />
        {paused && (
          <div className="blaster-pause">
            <button className="btn primary big" onClick={() => setPaused(false)}>▶ Keep going</button>
          </div>
        )}
      </div>
      <div className="blaster-controls row wrap">
        <button className="btn primary" onClick={() => { setHold(true); prompt(wave, () => setHold(false)) }}>🔊 Hear it again</button>
        <button className="btn ghost" onClick={() => setPaused(p => !p)}>{paused ? '▶ Resume' : '⏸ Pause'}</button>
        <button className="btn ghost" onClick={() => { stopSpeaking(); onExit() }}>Quit</button>
      </div>
    </div>
  )
}
