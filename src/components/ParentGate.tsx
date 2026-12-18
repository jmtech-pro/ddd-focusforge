import { useMemo, useState } from 'react'

// A quick grown-up check in front of settings and progress.
export function ParentGate({ onPass, onCancel }: { onPass: () => void; onCancel: () => void }) {
  const [a, b] = useMemo(() => [12 + Math.floor(Math.random() * 8), 3 + Math.floor(Math.random() * 6)], [])
  const [v, setV] = useState('')
  const [wrong, setWrong] = useState(false)
  const check = () => { if (Number(v) === a * b) onPass(); else setWrong(true) }
  return (
    <div className="overlay">
      <div className="card gate">
        <h2>Grown-ups only</h2>
        <p>To open settings, type the answer: <strong>{a} × {b}</strong></p>
        <input
          inputMode="numeric" value={v} autoFocus aria-label="Answer"
          onChange={e => { setV(e.target.value.replace(/\D/g, '')); setWrong(false) }}
          onKeyDown={e => { if (e.key === 'Enter') check() }}
        />
        {wrong && <p className="gentle">That's not it. Ask a grown-up to help.</p>}
        <div className="row">
          <button className="btn ghost" onClick={onCancel}>Back</button>
          <button className="btn primary" onClick={check}>Open</button>
        </div>
      </div>
    </div>
  )
}
