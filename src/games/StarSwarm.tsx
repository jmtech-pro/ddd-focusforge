import { useEffect, useRef, useState } from 'react'
import { useStore } from '../lib/store'
import { speak, stopSpeaking } from '../lib/speech'
import { addSession, recordAnswer } from '../lib/progress'
import type { BlasterWave } from '../content/games'
import { cheer } from '../components/feedback'
import { GameDone, GameIntro, makeWaves, prefersReducedMotion, type Speed, type Subject } from './common'

// Star Swarm: an original space-swarm shooter. Friendly space blobs float in formation, each
// carrying a word or answer. Move the ship and blast the one the game asks for.
const W = 400
const H = 600
const SHIP_Y = H - 56
const SWOOP_EVERY: Record<Speed, number> = { slow: 8, medium: 5.5, fast: 3.5 }
const SWOOP_TIME: Record<Speed, number> = { slow: 6, medium: 4.5, fast: 3.2 }
const SWAY: Record<Speed, number> = { slow: 0.6, medium: 0.9, fast: 1.3 }

interface Blob { word: string; homeX: number; homeY: number; x: number; y: number; w: number; h: number; hue: number; swoop: number | null; flash: number; dead: boolean; font: number }
interface Shot { x: number; y: number }
interface Spark { x: number; y: number; vx: number; vy: number; life: number; hue: number }

export function StarSwarm({ onBack }: { onBack: () => void }) {
  const [run, setRun] = useState<{ speed: Speed; subject: Subject; key: number } | null>(null)
  if (!run) {
    return (
      <GameIntro
        title="🛸 Star Swarm"
        subjects={['reading', 'math']}
        how={[
          <>Listen (or read the problem), then blast the blob with the right {''}answer.</>,
          <>👆 Tap where you want the ship to go and it fires. Or use ← → and Space.</>,
          <>🎯 Hit the wrong blob and you'll hear what it says. No lives lost.</>,
        ]}
        onStart={o => setRun({ ...o, key: Date.now() })}
        onBack={onBack}
      />
    )
  }
  return <SwarmGame key={run.key} speed={run.speed} subject={run.subject} onAgain={() => setRun(null)} onBack={onBack} />
}

function SwarmGame({ speed, subject, onAgain, onBack }: { speed: Speed; subject: Subject; onAgain: () => void; onBack: () => void }) {
  const { settings, updateProgress } = useStore()
  const choices = settings.gradeBand === 'K-2' ? 3 : 4
  const [waves] = useState<BlasterWave[]>(() => makeWaves(subject, settings.gradeBand, choices))
  const [hud, setHud] = useState({ index: 0, score: 0, streak: 0, firstTry: 0 })
  const [paused, setPaused] = useState(false)
  const [done, setDone] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pausedRef = useRef(false)
  pausedRef.current = paused

  // Everything the game loop changes lives in one ref, so the loop never waits for React.
  const g = useRef({
    index: 0, blobs: [] as Blob[], shots: [] as Shot[], sparks: [] as Spark[],
    shipX: W / 2, targetX: W / 2, fireWhenThere: false, cooldown: 0, hold: true, misses: 0,
    waveStart: 0, nextSwoop: 0, shield: 0, cleared: false, keys: { left: false, right: false },
    stars: Array.from({ length: 70 }, () => ({ x: Math.random() * W, y: Math.random() * H, s: 0.5 + Math.random() * 1.6 })),
    t: 0, started: Date.now(), firstTry: 0, score: 0, streak: 0,
  })

  const say = (text: string, then?: () => void) => {
    g.current.hold = true
    let finished = false
    const end = () => { if (finished) return; finished = true; g.current.hold = false; then?.() }
    speak(text, settings.speechRate, undefined, end)
    setTimeout(end, 2600 + text.length * 70) // keeps going if speech is not available
  }

  const startWave = (i: number) => {
    const s = g.current
    const wave = waves[i]
    const ctx = canvasRef.current?.getContext('2d')
    const n = wave.words.length
    const twoRows = n > 3
    s.blobs = wave.words.map((word, k) => {
      const col = twoRows ? k % 2 : k
      const cols = twoRows ? 2 : n
      const homeX = ((col + 0.5) / cols) * W
      const homeY = twoRows ? (k < 2 ? 110 : 205) : 130
      const maxW = W / cols - 18
      let font = 22
      if (ctx) {
        while (font > 13) { ctx.font = `bold ${font}px Lexend, system-ui, sans-serif`; if (ctx.measureText(word).width + 22 <= maxW) break; font-- }
      }
      const tw = ctx ? ctx.measureText(word).width : word.length * 12
      return { word, homeX, homeY, x: homeX, y: homeY, w: Math.max(64, tw + 22), h: 36, hue: [28, 200, 140, 290][k % 4], swoop: null, flash: 0, dead: false, font }
    })
    s.shots = []
    s.misses = 0
    s.cleared = false
    s.waveStart = s.t
    s.nextSwoop = s.t + SWOOP_EVERY[speed]
    setTimeout(() => say(wave.say), 300)
  }

  const finish = () => {
    const s = g.current
    setDone(true)
    updateProgress(p => addSession(p, { date: new Date().toISOString(), mode: 'practice', area: waves[0].area, minutes: (Date.now() - s.started) / 60000, correct: s.firstTry }))
  }

  const onHit = (b: Blob) => {
    const s = g.current
    const wave = waves[s.index]
    if (s.cleared) return
    if (b.word === wave.target) {
      s.cleared = true
      b.dead = true
      for (let i = 0; i < 26; i++) {
        const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 180
        s.sparks.push({ x: b.x, y: b.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.9, hue: b.hue })
      }
      const first = s.misses === 0
      s.score += (first ? 10 : 5) + Math.min(s.streak, 5)
      s.streak += 1
      if (first) s.firstTry += 1
      updateProgress(p => recordAnswer(p, wave.area, wave.skill, true, s.misses >= 2, (Date.now() - s.started) / 1000))
      setHud({ index: s.index, score: s.score, streak: s.streak, firstTry: s.firstTry })
      say(cheer(), () => setTimeout(() => {
        if (s.index + 1 >= waves.length) { finish(); return }
        s.index += 1
        setHud(h => ({ ...h, index: s.index }))
        startWave(s.index)
      }, 300))
    } else {
      b.flash = 0.7
      s.misses += 1
      s.streak = 0
      setHud(h => ({ ...h, streak: 0 }))
      say(wave.area === 'math' ? `Not ${b.word}. Try again. ${wave.say}` : `That's ${b.word}. Find: ${wave.target}`)
    }
  }

  // Game loop.
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = W * dpr
    canvas.height = H * dpr
    const ctx = canvas.getContext('2d')!
    ctx.scale(dpr, dpr)
    startWave(0)
    const reduced = prefersReducedMotion()
    let raf = 0
    let last = performance.now()
    const s = g.current

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const frozen = pausedRef.current || s.hold
      if (!pausedRef.current) s.t += dt
      const wave = waves[s.index]

      // Ship
      if (s.keys.left) s.targetX = Math.max(24, s.shipX - 40)
      if (s.keys.right) s.targetX = Math.min(W - 24, s.shipX + 40)
      if (!pausedRef.current) {
        const d = s.targetX - s.shipX
        s.shipX += Math.sign(d) * Math.min(Math.abs(d), 340 * dt)
        s.cooldown -= dt
        if (s.fireWhenThere && Math.abs(s.targetX - s.shipX) < 4) { s.fireWhenThere = false; fire() }
      }

      if (!frozen) {
        // Formation sway and the occasional swoop down toward the ship.
        const sway = Math.sin(s.t * SWAY[speed]) * (reduced ? 10 : 26)
        if (s.t > s.nextSwoop && !s.cleared) {
          const free = s.blobs.filter(b => !b.dead && b.swoop === null)
          if (free.length) free[Math.floor(Math.random() * free.length)].swoop = 0
          s.nextSwoop = s.t + SWOOP_EVERY[speed]
        }
        for (const b of s.blobs) {
          let x = b.homeX + sway, y = b.homeY
          if (b.swoop !== null) {
            b.swoop += dt / SWOOP_TIME[speed]
            const p = b.swoop
            x += Math.sin(p * Math.PI * 2) * 110
            y += Math.sin(p * Math.PI) * (SHIP_Y - b.homeY - 90)
            if (b.swoop >= 1) b.swoop = null
          }
          b.x = Math.max(b.w / 2 + 4, Math.min(W - b.w / 2 - 4, x))
          b.y = y
          if (!b.dead && Math.abs(b.y - SHIP_Y) < 34 && Math.abs(b.x - s.shipX) < b.w / 2 + 16 && s.shield <= 0) s.shield = 1
        }
        // Shots
        for (const sh of s.shots) sh.y -= 720 * dt
        for (const sh of s.shots) {
          for (const b of s.blobs) {
            if (!b.dead && Math.abs(sh.x - b.x) < b.w / 2 && Math.abs(sh.y - b.y) < b.h / 2 + 18) { sh.y = -99; onHit(b); break }
          }
        }
        s.shots = s.shots.filter(sh => sh.y > -20)
      }
      for (const b of s.blobs) b.flash = Math.max(0, b.flash - dt)
      s.shield = Math.max(0, s.shield - dt)
      for (const p of s.sparks) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt }
      s.sparks = s.sparks.filter(p => p.life > 0)

      // Draw
      const bg = ctx.createLinearGradient(0, 0, 0, H)
      bg.addColorStop(0, '#0f1433'); bg.addColorStop(1, '#2d2a6b')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, W, H)
      ctx.fillStyle = 'rgba(255,255,255,0.7)'
      for (const st of s.stars) {
        if (!pausedRef.current && !reduced) { st.y += st.s * 18 * dt; if (st.y > H) { st.y = 0; st.x = Math.random() * W } }
        ctx.fillRect(st.x, st.y, st.s, st.s)
      }
      const hint = wave && !s.cleared && (s.misses >= 2 || s.t - s.waveStart > 22)
      for (const b of s.blobs) if (!b.dead) drawBlob(ctx, b, s.t, !!hint && b.word === wave.target)
      ctx.strokeStyle = '#ffe9a8'
      ctx.lineWidth = 4
      ctx.shadowColor = '#ffb347'; ctx.shadowBlur = 10
      for (const sh of s.shots) { ctx.beginPath(); ctx.moveTo(sh.x, sh.y); ctx.lineTo(sh.x, sh.y + 16); ctx.stroke() }
      ctx.shadowBlur = 0
      for (const p of s.sparks) { ctx.fillStyle = `hsla(${p.hue},90%,65%,${p.life})`; ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2); ctx.fill() }
      drawShip(ctx, s.shipX, SHIP_Y, s.shield)
      raf = requestAnimationFrame(frame)
    }
    const fire = () => {
      if (s.cooldown > 0 || s.hold || pausedRef.current || s.cleared) return
      s.cooldown = 0.3
      if (s.shots.length < 3) s.shots.push({ x: s.shipX, y: SHIP_Y - 26 })
    }
    ;(s as unknown as { fire: () => void }).fire = fire
    raf = requestAnimationFrame(frame)

    const key = (down: boolean) => (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') { s.keys.left = down; e.preventDefault() }
      else if (e.key === 'ArrowRight') { s.keys.right = down; e.preventDefault() }
      else if ((e.key === ' ' || e.key === 'ArrowUp') && down) { fire(); e.preventDefault() }
      if (!down && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) s.targetX = s.shipX
    }
    const kd = key(true), ku = key(false)
    window.addEventListener('keydown', kd)
    window.addEventListener('keyup', ku)
    const onVis = () => { if (document.hidden) setPaused(true) }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', kd)
      window.removeEventListener('keyup', ku)
      document.removeEventListener('visibilitychange', onVis)
      stopSpeaking()
    }
    // The loop is set up once per game.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const tap = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * W
    const s = g.current
    s.targetX = Math.max(24, Math.min(W - 24, x))
    s.fireWhenThere = true
  }

  if (done) {
    return <GameDone title="Swarm cleared! 🛸" score={hud.score} firstTry={hud.firstTry} total={waves.length} noun={subject === 'reading' ? 'words' : 'answers'} onAgain={onAgain} onBack={onBack} />
  }
  const wave = waves[hud.index]
  return (
    <div className="blaster">
      <div className="blaster-bar">
        <span>🎯 {hud.index + 1} / {waves.length}</span>
        {wave?.show && <span className="blaster-problem" aria-live="polite">{wave.show}</span>}
        <span>⭐ {hud.score}{hud.streak >= 2 ? ` · 🔥 ${hud.streak}` : ''}</span>
      </div>
      <div className="canvas-wrap">
        <canvas ref={canvasRef} className="game-canvas" onPointerDown={tap} aria-label="Star Swarm play area. Tap to move and fire." />
        {paused && <div className="blaster-pause"><button className="btn primary big" onClick={() => setPaused(false)}>▶ Keep going</button></div>}
      </div>
      <div className="blaster-controls row wrap">
        <button className="btn primary" onClick={() => wave && say(wave.say)}>🔊 Hear it again</button>
        <button className="btn" onClick={() => (g.current as unknown as { fire: () => void }).fire?.()}>🔥 Fire</button>
        <button className="btn ghost" onClick={() => setPaused(p => !p)}>{paused ? '▶ Resume' : '⏸ Pause'}</button>
        <button className="btn ghost" onClick={() => { stopSpeaking(); onAgain() }}>Quit</button>
      </div>
    </div>
  )
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function drawBlob(ctx: CanvasRenderingContext2D, b: Blob, t: number, hint: boolean) {
  const bob = Math.sin(t * 3 + b.homeX) * 2
  const y = b.y + bob
  // body
  ctx.fillStyle = b.flash > 0 ? '#ff6b5b' : `hsl(${b.hue},75%,58%)`
  ctx.beginPath()
  ctx.ellipse(b.x, y - 26, 20, 15, 0, 0, Math.PI * 2)
  ctx.fill()
  // little feet
  for (const dx of [-12, 0, 12]) { ctx.beginPath(); ctx.arc(b.x + dx, y - 12, 4, 0, Math.PI * 2); ctx.fill() }
  // eyes
  ctx.fillStyle = '#fff'
  ctx.beginPath(); ctx.arc(b.x - 7, y - 29, 5, 0, Math.PI * 2); ctx.arc(b.x + 7, y - 29, 5, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = '#1f2430'
  ctx.beginPath(); ctx.arc(b.x - 6, y - 28, 2.4, 0, Math.PI * 2); ctx.arc(b.x + 8, y - 28, 2.4, 0, Math.PI * 2); ctx.fill()
  // word label
  if (hint) { ctx.shadowColor = '#7fe0a0'; ctx.shadowBlur = 18 }
  ctx.fillStyle = b.flash > 0 ? '#ffe1dc' : '#fff7e0'
  roundRect(ctx, b.x - b.w / 2, y - 4, b.w, b.h, 10)
  ctx.fill()
  ctx.shadowBlur = 0
  ctx.lineWidth = hint ? 4 : 2.5
  ctx.strokeStyle = hint ? '#4cc37a' : '#ffcf5a'
  ctx.stroke()
  ctx.fillStyle = '#1f2430'
  ctx.font = `bold ${b.font}px Lexend, system-ui, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(b.word, b.x, y - 4 + b.h / 2 + 1)
}

function drawShip(ctx: CanvasRenderingContext2D, x: number, y: number, shield: number) {
  if (shield > 0) {
    ctx.strokeStyle = `rgba(127,208,255,${shield})`
    ctx.lineWidth = 3
    ctx.beginPath(); ctx.arc(x, y, 34, 0, Math.PI * 2); ctx.stroke()
  }
  ctx.fillStyle = '#e0632b'
  ctx.beginPath()
  ctx.moveTo(x, y - 26); ctx.lineTo(x + 20, y + 16); ctx.lineTo(x + 7, y + 10); ctx.lineTo(x, y + 18); ctx.lineTo(x - 7, y + 10); ctx.lineTo(x - 20, y + 16)
  ctx.closePath(); ctx.fill()
  ctx.fillStyle = '#7fd0ff'
  ctx.beginPath(); ctx.ellipse(x, y - 4, 5, 9, 0, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = '#ffcf5a'
  ctx.beginPath(); ctx.moveTo(x - 5, y + 18); ctx.lineTo(x, y + 28 + Math.random() * 5); ctx.lineTo(x + 5, y + 18); ctx.fill()
}
