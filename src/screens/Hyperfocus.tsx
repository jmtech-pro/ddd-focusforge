import { useEffect, useRef, useState } from 'react'
import { THEMES, themeById } from '../content/themes'
import { themedItems } from '../content/words'
import { makeProblem } from '../content/math'
import { useStore } from '../lib/store'
import { addSession, type Area } from '../lib/progress'
import { speak } from '../lib/speech'
import { SpeakText } from '../components/SpeakText'
import { WordBuilder } from './WordBuilder'
import { NumberDash } from './NumberDash'

export interface QuestConfig { themeId: string; area: Area; minutes: number }

export function HyperfocusSetup({ onStart }: { onStart: (q: QuestConfig) => void }) {
  const [themeId, setThemeId] = useState<string | null>(null)
  const [area, setArea] = useState<Area>('reading')
  const [minutes, setMinutes] = useState(10)
  return (
    <div className="screen">
      <h2>⚡ Hyperfocus quest</h2>
      <SpeakText text="Pick something you love. Then lock in and go deep." auto />
      <h3>1. Pick your passion</h3>
      <div className="theme-grid">
        {THEMES.map(t => (
          <button key={t.id} className={`theme ${themeId === t.id ? 'on' : ''}`} style={{ ['--theme' as string]: t.color }} onClick={() => setThemeId(t.id)}>
            <span className="emoji">{t.icon}</span>{t.name}
          </button>
        ))}
      </div>
      <h3>2. Pick your quest</h3>
      <div className="seg">
        <button className={area === 'reading' ? 'on' : ''} onClick={() => setArea('reading')}>🧩 Words</button>
        <button className={area === 'math' ? 'on' : ''} onClick={() => setArea('math')}>🔢 Numbers</button>
      </div>
      <h3>3. How long?</h3>
      <div className="seg">
        {[5, 10, 15, 20].map(m => <button key={m} className={minutes === m ? 'on' : ''} onClick={() => setMinutes(m)}>{m} min</button>)}
      </div>
      <button className="btn primary big" disabled={!themeId} onClick={() => themeId && onStart({ themeId, area, minutes })}>
        Lock in 🔒
      </button>
    </div>
  )
}

export function HyperfocusRun({ quest, onEnd }: { quest: QuestConfig; onEnd: (correct: number, minutes: number) => void }) {
  const { settings } = useStore()
  const theme = themeById(quest.themeId)
  const total = quest.minutes * 60
  const [elapsed, setElapsed] = useState(0)
  const [landing, setLanding] = useState(false)
  const correct = useRef(0)

  useEffect(() => {
    if (landing) return
    const t = setInterval(() => setElapsed(e => e + 1), 1000)
    return () => clearInterval(t)
  }, [landing])

  useEffect(() => {
    if (elapsed >= total && !landing) {
      setLanding(true)
      speak('Great focus! Your quest time is up. Take a break, or do one more round.', settings.speechRate)
    }
  }, [elapsed, total, landing, settings.speechRate])

  // Count correct answers by watching progress XP grow during the quest.
  const { progress } = useStore()
  const startXp = useRef(progress.xp[quest.area])
  useEffect(() => { correct.current = progress.xp[quest.area] - startXp.current}, [progress, quest.area])

  const pct = Math.min(100, (100 * elapsed) / total)

  return (
    <div className="hf-run" style={{ ['--theme' as string]: theme.color }}>
      <div className="hf-bar">
        <span className="hf-name">{theme.icon} {theme.name}</span>
        <button className="btn ghost small" onClick={() => onEnd(correct.current, elapsed / 60)}>Finish</button>
        <div className="flow-bar" aria-label="Quest time"><div className="flow-fill" style={{ width: `${pct}%` }} /></div>
      </div>
      {quest.area === 'reading'
        ? <WordBuilder endless items={themedItems(theme.id, 5)} onNeedMore={() => themedItems(theme.id, 5)} onFinish={() => {}} />
        : <NumberDash endless count={999} make={() => makeProblem(settings.gradeBand, theme)} onFinish={() => {}} />}
      {landing && (
        <div className="overlay">
          <div className="card">
            <h2>🛬 Quest time is up</h2>
            <p>You stayed locked in for {quest.minutes} minutes. That's your superpower at work.</p>
            <div className="row">
              <button className="btn ghost" onClick={() => { setLanding(false); setElapsed(total - 120) }}>2 more minutes</button>
              <button className="btn primary" onClick={() => onEnd(correct.current, elapsed / 60)}>Finish quest</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export function HyperfocusReflect({ quest, correct, minutes, onHome }: { quest: QuestConfig; correct: number; minutes: number; onHome: () => void }) {
  const { updateProgress } = useStore()
  const [rating, setRating] = useState<number | null>(null)
  const badge = minutes >= 15 ? 'Deep Diver' : minutes >= 8 ? 'Steady Striker' : 'Quick Spark'
  const save = (r: number) => {
    setRating(r)
    updateProgress(p => addSession(p, {
      date: new Date().toISOString(), mode: 'hyperfocus', area: quest.area, theme: themeById(quest.themeId).name,
      minutes, correct, focusRating: r,
    }))
  }
  return (
    <div className="screen">
      <div className="card done">
        <h2>🏅 {badge}</h2>
        <SpeakText auto big text={`${Math.round(minutes)} minutes of focus and ${correct} correct answers. How focused did you feel?`} />
        <div className="rating">
          {['😵', '😕', '🙂', '😃', '🔥'].map((e, i) => (
            <button key={i} className={`rate ${rating === i + 1 ? 'on' : ''}`} disabled={rating !== null} onClick={() => save(i + 1)} aria-label={`${i + 1} of 5`}>{e}</button>
          ))}
        </div>
        {rating !== null && <p>Saved. Noticing your focus is how you learn to aim it.</p>}
        <button className="btn primary" onClick={onHome}>Home</button>
      </div>
    </div>
  )
}
