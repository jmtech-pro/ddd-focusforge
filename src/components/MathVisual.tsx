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
    case 'shape':
      return <ShapeVisual shape={v.shape} labels={v.labels} />
    case 'grid':
      return <GridVisual points={v.points} />
    default:
      return null
  }
}

// Simple labeled shapes for geometry. Not to scale.
function ShapeVisual({ shape, labels }: { shape: 'rect' | 'triangle' | 'right' | 'box' | 'circle'; labels: string[] }) {
  const t = (x: number, y: number, s: string, anchor: 'middle' | 'start' | 'end' = 'middle') => (
    <text x={x} y={y} textAnchor={anchor} fontSize="18" fontWeight="600" fill="currentColor">{s}</text>
  )
  const stroke = { fill: 'var(--soft)', stroke: 'var(--accent)', strokeWidth: 3 }
  return (
    <svg className="shape-visual" viewBox="0 0 260 170" aria-hidden>
      {shape === 'rect' && <><rect x={50} y={30} width={160} height={100} {...stroke} />{t(130, 155, labels[0])}{t(40, 86, labels[1], 'end')}</>}
      {shape === 'triangle' && labels.length === 2 && (
        <><polygon points="40,140 220,140 150,30" {...stroke} /><line x1={150} y1={30} x2={150} y2={140} stroke="currentColor" strokeDasharray="5 4" />
          {t(130, 162, labels[0])}{t(158, 95, labels[1], 'start')}</>
      )}
      {shape === 'triangle' && labels.length === 3 && (
        <><polygon points="40,140 220,140 150,30" {...stroke} />{t(62, 132, labels[0], 'start')}{t(200, 132, labels[1], 'end')}{t(150, 58, labels[2])}</>
      )}
      {shape === 'right' && (
        <><polygon points="60,140 60,30 220,140" {...stroke} /><rect x={60} y={124} width={16} height={16} fill="none" stroke="currentColor" />
          {t(48, 90, labels[0], 'end')}{t(140, 162, labels[1])}{t(150, 78, labels[2], 'start')}</>
      )}
      {shape === 'box' && (
        <><polygon points="40,60 170,60 170,145 40,145" {...stroke} /><polygon points="40,60 80,25 210,25 170,60" {...stroke} /><polygon points="170,60 210,25 210,110 170,145" {...stroke} />
          {t(105, 165, labels[0])}{t(200, 140, labels[1], 'start')}{t(32, 108, labels[2], 'end')}</>
      )}
      {shape === 'circle' && (
        <><circle cx={130} cy={85} r={70} {...stroke} /><line x1={130} y1={85} x2={200} y2={85} stroke="currentColor" strokeWidth="2" /><circle cx={130} cy={85} r={3} fill="currentColor" />
          {t(165, 78, `r = ${labels[0]}`)}</>
      )}
    </svg>
  )
}

// A coordinate grid from -6 to 6 (stretched to fit the points) with a line through them.
function GridVisual({ points }: { points: [number, number][] }) {
  const all = points.flat()
  const lim = Math.max(6, ...all.map(Math.abs)) + 1
  const S = 220, P = 10, X = (n: number) => P + ((n + lim) / (2 * lim)) * S, Y = (n: number) => P + ((lim - n) / (2 * lim)) * S
  const ticks = Array.from({ length: 2 * lim + 1 }, (_, i) => i - lim)
  return (
    <svg className="grid-visual" viewBox={`0 0 ${S + 2 * P} ${S + 2 * P}`} aria-hidden>
      {ticks.map(n => (
        <g key={n} stroke="var(--line)">
          <line x1={X(n)} x2={X(n)} y1={Y(lim)} y2={Y(-lim)} /><line y1={Y(n)} y2={Y(n)} x1={X(-lim)} x2={X(lim)} />
        </g>
      ))}
      <line x1={X(-lim)} x2={X(lim)} y1={Y(0)} y2={Y(0)} stroke="currentColor" strokeWidth="2" />
      <line y1={Y(-lim)} y2={Y(lim)} x1={X(0)} x2={X(0)} stroke="currentColor" strokeWidth="2" />
      {points.length === 2 && <line x1={X(points[0][0])} y1={Y(points[0][1])} x2={X(points[1][0])} y2={Y(points[1][1])} stroke="var(--accent)" strokeWidth="3" />}
      {points.map(([x, y], i) => <circle key={i} cx={X(x)} cy={Y(y)} r={6} fill="var(--reading)" />)}
    </svg>
  )
}

function Dots({ n, cls }: { n: number; cls: string }) {
  return <span className="dot-group">{Array.from({ length: n }, (_, i) => <span key={i} className={`dot-c ${cls}`} />)}</span>
}
