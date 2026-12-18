import type { Visual } from '../content/math'

// Visual models for math: dots, arrays, number lines, fraction groups and a balance.
export function MathVisual({ v }: { v: Visual }) {
  switch (v.kind) {
    case 'dots': {
      const [a, b] = v.groups
      if (v.op === '+') {
        return (
          <div className="dots" aria-hidden>
            <Dots n={a} cls="a" /> <span className="op">+</span> <Dots n={b} cls="b" />
          </div>
        )
      }
      return (
        <div className="dots" aria-hidden>
          {Array.from({ length: a }, (_, i) => <span key={i} className={`dot-c ${i >= a - b ? 'crossed' : 'a'}`} />)}
        </div>
      )
    }
    case 'array': {
      if (v.rows * v.cols > 100) return null
      return (
        <div className="array" aria-hidden style={{ gridTemplateColumns: `repeat(${v.cols}, 1fr)` }}>
          {Array.from({ length: v.rows * v.cols }, (_, i) => (
            <span key={i} className={`dot-c ${Math.floor(i / v.cols) % 2 ? 'b' : 'a'}`} />
          ))}
        </div>
      )
    }
    case 'numberline': {
      const lo = -15, hi = 15, W = 620, X = (n: number) => 20 + ((n - lo) / (hi - lo)) * (W - 40)
      const end = v.start + v.move
      return (
        <svg className="numberline" viewBox={`0 0 ${W} 80`} aria-hidden>
          <line x1={X(lo)} x2={X(hi)} y1={50} y2={50} stroke="currentColor" strokeWidth="2" />
          {Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).map(n => (
            <g key={n}>
              <line x1={X(n)} x2={X(n)} y1={n % 5 === 0 ? 42 : 46} y2={n % 5 === 0 ? 58 : 54} stroke="currentColor" />
              {n % 5 === 0 && <text x={X(n)} y={74} textAnchor="middle" fontSize="12" fill="currentColor">{n}</text>}
            </g>
          ))}
          <circle cx={X(v.start)} cy={50} r={7} fill="var(--accent)" />
          <path d={`M${X(v.start)} 40 Q ${(X(v.start) + X(end)) / 2} ${8} ${X(end)} 40`} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeDasharray="5 4" />
        </svg>
      )
    }
    case 'fraction': {
      const each = v.whole / v.parts
      return (
        <div className="fraction-groups" aria-hidden>
          {Array.from({ length: v.parts }, (_, g) => (
            <div key={g} className={`fgroup ${g === 0 ? 'pick' : ''}`}>
              {Array.from({ length: each }, (_, i) => <span key={i} className="dot-c a" />)}
            </div>
          ))}
        </div>
      )
    }
    case 'balance':
      return (
        <div className="balance" aria-hidden>
          <span className="pan">{v.left}</span><span className="pivot">⚖️</span><span className="pan">{v.right}</span>
        </div>
      )
    default:
      return null
  }
}

function Dots({ n, cls }: { n: number; cls: string }) {
  return <span className="dot-group">{Array.from({ length: n }, (_, i) => <span key={i} className={`dot-c ${cls}`} />)}</span>
}
