import { useEffect, useState } from 'react'
import { speak } from '../lib/speech'
import { useStore } from '../lib/store'

const MOVES = [
  '10 jumping jacks',
  '5 slow squats',
  '5 wall push-ups',
  '6 shrimp drills on the floor, like in jiu-jitsu',
  'Stretch up tall, then touch your toes, 3 times',
  'March in place for 20 seconds',
  '5 big breaths: in for 4, out for 4',
  '3 superhero poses, hold each for 5 seconds',
]

// A movement break. It never ends the session; the learner taps back in when ready.
export function BreakOverlay({ onDone }: { onDone: () => void }) {
  const { settings } = useStore()
  const [move] = useState(() => MOVES[Math.floor(Math.random() * MOVES.length)])
  const [left, setLeft] = useState(60)
  useEffect(() => { speak(`Movement break! Try this: ${move}.`, settings.speechRate) }, [move, settings.speechRate])
  useEffect(() => {
    if (left <= 0) return
    const t = setTimeout(() => setLeft(l => l - 1), 1000)
    return () => clearTimeout(t)
  }, [left])
  return (
    <div className="overlay">
      <div className="card break">
        <h2>🏃 Movement break</h2>
        <p className="break-move">{move}</p>
        <div className="timer-bar"><div className="timer-fill" style={{ width: `${(100 * left) / 60}%` }} /></div>
        <button className="btn primary" onClick={onDone}>{left > 0 ? "I'm back!" : 'Ready to go!'}</button>
      </div>
    </div>
  )
}
