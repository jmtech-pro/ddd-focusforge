import { useCallback, useEffect, useRef, useState } from 'react'
import { useStore } from '../lib/store'
import { speak, stopSpeaking } from '../lib/speech'
import { addSession, recordAnswer } from '../lib/progress'
import type { BlasterWave } from '../content/games'
import { cheer } from '../components/feedback'
import { GameDone, GameIntro, makeWaves, prefersReducedMotion, type Speed, type Subject } from './common'

// Road Rally: an original top-down road racer. Answer gates roll toward you on a three-lane road.
// Steer into the lane with the right word or answer, and dodge the cones on the way.
const LANES = 3
const GATE_SECONDS: Record<Speed, number> = { slow: 9, medium: 6.5, fast: 4.5 } // time for a gate to reach the car
const CAR_Y = 84 // percent from the top where the car sits

export function RoadRally({ onBack }: { onBack: () => void }) {
  const [run, setRun] = useState<{ speed: Speed; subject: Subject; key: number } | null>(null)
  if (!run) {
    return (
      <GameIntro
        title="🏎️ Road Rally"
        subjects={['reading', 'math']}
        how={[
          <>Listen (or read the problem), then steer into the lane with the right answer.</>,
          <>🕹️ Tap ◀ ▶, use the arrow keys, or tap the left or right side of the road.</>,
          <>🚧 Dodge the cones. A wrong gate just slows you down for a moment.</>,
        ]}
        onStart={o => setRun({ ...o, key: Date.now() })}
        onBack={onBack}
      />
    )
  }
  return <RallyGame key={run.key} speed={run.speed} subject={run.subject} onAgain={() => setRun(null)} onBack={onBack} />
}

function RallyGame({ speed, subject, onAgain, onBack }: { speed: Speed; subject: Subject; onAgain: () => void; onBack: () => void }) {
  const { settings, updateProgress } = useStore()
  const [waves] = useState<BlasterWave[]>(() => makeWaves(subject, settings.gradeBand, LANES))
  const [index, setIndex] = useState(0)
  const [gateY, setGateY] = useState(-12)
  const [cone, setCone] = useState<{ lane: number; y: number } | null>(null)
  const [lane, setLane] = useState(1)
  const [hold, setHold] = useState(true)
  const [paused, setPaused] = useState(false)
  const [result, setResult] = useState<'ok' | 'bad' | null>(null)
  const [bump, setBump] = useState(false)
  const [misses, setMisses] = useState(0)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [firstTry, setFirstTry] = useState(0)
  const [roll, setRoll] = useState(0) // road stripe scroll
  const [done, setDone] = useState(false)
  const laneRef = useRef(1)
  laneRef.current = lane
  const started = useRef(Date.now())
  const gateStart = useRef(Date.now())
  const wave = waves[index]
  const reduced = prefersReducedMotion()

  const say = useCallback((text: string, then?: () => void) => {
    setHold(true)
    let finished = false
    const end = () => { if (finished) return; finished = true; setHold(false); then?.() }
    speak(text, settings.speechRate, undefined, end)
    setTimeout(end, 2600 + text.length * 70)
  }, [settings.speechRate])

  // New gate: ask, then let it roll. A cone shows up in a random lane on some gates.
  useEffect(() => {
    if (!wave) return
    setGateY(-12); setResult(null)
    setCone(Math.random() < 0.6 ? { lane: Math.floor(Math.random() * LANES), y: -40 } : null)
    gateStart.current = Date.now()
    const t = setTimeout(() => say(wave.say), 300)
    return () => clearTimeout(t)
  }, [index, wave, say])

  const running = !hold && !paused && !done && result === null

  useEffect(() => {
    if (!running) return
    let raf = 0
    let last = performance.now()
    const slow = bump ? 0.45 : 1
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const v = ((CAR_Y + 12) / GATE_SECONDS[speed]) * slow
      setGateY(y => y + v * dt)
      setCone(c => (c ? { ...c, y: c.y + v * dt } : c))
      if (!reduced) setRoll(r => (r + v * dt * 4) % 100)
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [running, speed, bump, reduced])

  const next = useCallback(() => {
    if (index + 1 >= waves.length) {
      setDone(true)
      updateProgress(p => addSession(p, { date: new Date().toISOString(), mode: 'practice', area: waves[0].area, minutes: (Date.now() - started.current) / 60000, correct: firstTry }))
    } else {
      setMisses(0)
      setIndex(i => i + 1)
    }
  }, [index, waves, updateProgress, firstTry])

  // Cone hit: a quick wobble.
  useEffect(() => {
    if (!cone || cone.y < CAR_Y - 6 || cone.y > CAR_Y + 4) return
    if (cone.lane === laneRef.current) {
      setCone(null)
      setBump(true)
      setStreak(0)
      setTimeout(() => setBump(false), 900)
    }
  }, [cone])

  // The gate reaches the car: check the lane.
  useEffect(() => {
    if (!wave || result !== null || gateY < CAR_Y - 4) return
    const picked = wave.words[laneRef.current]
    if (picked === wave.target) {
      const first = misses === 0
      setResult('ok')
      setScore(s => s + (first ? 10 : 5) + Math.min(streak, 5))
      setStreak(s => s + 1)
      if (first) setFirstTry(n => n + 1)
      updateProgress(p => recordAnswer(p, wave.area, wave.skill, true, misses >= 1, (Date.now() - gateStart.current) / 1000))
      say(cheer(), () => setTimeout(next, 250))
    } else {
      setResult('bad')
      setStreak(0)
      setMisses(m => m + 1)
      updateProgress(p => recordAnswer(p, wave.area, wave.skill, false, false, (Date.now() - gateStart.current) / 1000))
      setBump(true)
      setTimeout(() => setBump(false), 900)
      say(wave.area === 'math' ? `That was ${picked}. The answer is ${wave.target}.` : `That was ${picked}. The word was ${wave.target}.`, () => setTimeout(next, 400))
    }
  }, [gateY, wave, result, misses, streak, say, next, updateProgress])

  const steer = useCallback((d: -1 | 1) => setLane(l => Math.max(0, Math.min(LANES - 1, l + d))), [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') { steer(-1); e.preventDefault() }
      if (e.key === 'ArrowRight' || e.key === 'd') { steer(1); e.preventDefault() }
    }
    const onVis = () => { if (document.hidden) setPaused(true) }
    window.addEventListener('keydown', onKey)
    document.addEventListener('visibilitychange', onVis)
    return () => { window.removeEventListener('keydown', onKey); document.removeEventListener('visibilitychange', onVis); stopSpeaking() }
  }, [steer])

  if (done) return <GameDone title="Finish line! 🏁" score={score} firstTry={firstTry} total={waves.length} noun={subject === 'reading' ? 'words' : 'answers'} onAgain={onAgain} onBack={onBack} />
  if (!wave) return <div className="card"><p>Nothing to play for this grade yet.</p><button className="btn" onClick={onAgain}>Back</button></div>

  const laneX = (l: number) => `${((l + 0.5) / LANES) * 100}%`
  return (
    <div className="blaster">
      <div className="blaster-bar">
        <span>🏁 {index + 1} / {waves.length}</span>
        {wave.show && <span className="blaster-problem" aria-live="polite">{wave.show}</span>}
        <span>⭐ {score}{streak >= 2 ? ` · 🔥 ${streak}` : ''}</span>
      </div>
      <div
        className={`road${paused ? ' is-paused' : ''}`}
        style={{ ['--roll' as string]: `${roll}%` }}
        onPointerDown={e => {
          const r = e.currentTarget.getBoundingClientRect()
          steer(e.clientX - r.left < r.width / 2 ? -1 : 1)
        }}
        role="application"
        aria-label="Road Rally road. Tap left or right to change lanes."
      >
        <div className="road-stripes" aria-hidden="true" />
        <div className="road-gate" style={{ top: `${gateY}%` }}>
          {wave.words.map((w, i) => (
            <div key={`${index}-${i}`} className={`gate-sign${result && w === wave.target ? ' right' : ''}${result === 'bad' && i === lane ? ' wrong' : ''}`} style={{ left: laneX(i) }}>{w}</div>
          ))}
        </div>
        {cone && <div className="road-cone" style={{ left: laneX(cone.lane), top: `${cone.y}%` }} aria-hidden="true">🚧</div>}
        <div className={`road-car${bump ? ' bump' : ''}${result === 'ok' ? ' boost' : ''}`} style={{ left: laneX(lane), top: `${CAR_Y}%` }} aria-label={`Your car, lane ${lane + 1}`}>
          <div className="car-body"><span className="car-window" /></div>
        </div>
        {paused && <div className="blaster-pause"><button className="btn primary big" onClick={() => setPaused(false)}>▶ Keep going</button></div>}
      </div>
      <div className="rally-steer">
        <button className="btn big" aria-label="Steer left" onClick={() => steer(-1)}>◀</button>
        <button className="btn primary" onClick={() => say(wave.say)}>🔊 Hear it</button>
        <button className="btn big" aria-label="Steer right" onClick={() => steer(1)}>▶</button>
      </div>
      <div className="blaster-controls row wrap">
        <button className="btn ghost" onClick={() => setPaused(p => !p)}>{paused ? '▶ Resume' : '⏸ Pause'}</button>
        <button className="btn ghost" onClick={() => { stopSpeaking(); onAgain() }}>Quit</button>
      </div>
    </div>
  )
}
