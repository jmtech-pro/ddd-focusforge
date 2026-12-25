import { useState, type ReactNode } from 'react'
import { blasterWaves, mathWaves, type BlasterWave } from '../content/games'
import type { GradeBand } from '../lib/settings'

export type Speed = 'slow' | 'medium' | 'fast'
export type Subject = 'reading' | 'math'
export const ROUND = 10

export function makeWaves(subject: Subject, band: GradeBand, choices: number): BlasterWave[] {
  return subject === 'reading' ? blasterWaves(band, ROUND, choices) : mathWaves(band, ROUND, choices)
}

// Shared start screen: how to play, reading or math, and speed.
export function GameIntro({ title, how, subjects, onStart, onBack }: {
  title: string
  how: ReactNode[]
  subjects: Subject[]
  onStart: (o: { speed: Speed; subject: Subject }) => void
  onBack: () => void
}) {
  const [speed, setSpeed] = useState<Speed>('slow')
  const [subject, setSubject] = useState<Subject>(subjects[0])
  return (
    <div className="card blaster-intro">
      <h2>{title}</h2>
      <ul className="blaster-how">{how.map((h, i) => <li key={i}>{h}</li>)}</ul>
      {subjects.length > 1 && (
        <div className="seg" role="radiogroup" aria-label="Practice">
          {subjects.map(s => (
            <button key={s} role="radio" aria-checked={subject === s} className={subject === s ? 'on' : ''} onClick={() => setSubject(s)}>
              {s === 'reading' ? '🔤 Words' : '🔢 Math'}
            </button>
          ))}
        </div>
      )}
      <div className="seg" role="radiogroup" aria-label="Speed">
        {(['slow', 'medium', 'fast'] as Speed[]).map(s => (
          <button key={s} role="radio" aria-checked={speed === s} className={speed === s ? 'on' : ''} onClick={() => setSpeed(s)}>
            {s === 'slow' ? '🐢 Slow' : s === 'medium' ? '🐇 Medium' : '⚡ Fast'}
          </button>
        ))}
      </div>
      <button className="btn primary big" onClick={() => onStart({ speed, subject })}>Start</button>
      <p className="sub small">Words and problems match the grade level set in 🔒 Grown-ups.</p>
      <button className="btn ghost small" onClick={onBack}>← All games</button>
    </div>
  )
}

export function GameDone({ title, score, firstTry, total, noun, onAgain, onBack }: {
  title: string; score: number; firstTry: number; total: number; noun: string; onAgain: () => void; onBack: () => void
}) {
  return (
    <div className="card done blaster-done">
      <h2>{title}</h2>
      <p className="big-score">{score} points</p>
      <p>You got <strong>{firstTry}</strong> of {total} {noun} on the first try.</p>
      <div className="row wrap">
        <button className="btn primary" onClick={onAgain}>Play again</button>
        <button className="btn ghost" onClick={onBack}>All games</button>
      </div>
    </div>
  )
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
