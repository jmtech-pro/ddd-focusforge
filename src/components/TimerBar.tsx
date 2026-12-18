import { useEffect, useState } from 'react'

// A visual countdown bar. When it runs out nothing bad happens: it just offers help.
export function TimerBar({ seconds, resetKey, onDone }: { seconds: number; resetKey: unknown; onDone?: () => void }) {
  const [left, setLeft] = useState(seconds)
  useEffect(() => { setLeft(seconds) }, [seconds, resetKey])
  useEffect(() => {
    if (left <= 0) { onDone?.(); return }
    const t = setTimeout(() => setLeft(l => l - 1), 1000)
    return () => clearTimeout(t)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left])
  return (
    <div className="timer-bar" role="progressbar" aria-valuemin={0} aria-valuemax={seconds} aria-valuenow={left} aria-label="Time left">
      <div className="timer-fill" style={{ width: `${(100 * left) / seconds}%` }} />
    </div>
  )
}
