import { beltFor } from '../lib/progress'

export function BeltBadge({ xp, label }: { xp: number; label: string }) {
  const { belt, stripes, toNext } = beltFor(xp)
  return (
    <div className="belt-badge" title={`${toNext} more correct for the next stripe`}>
      <div className="belt" style={{ background: belt.color, color: belt.ink }}>
        <span className="belt-tip">
          {Array.from({ length: 4 }, (_, i) => <span key={i} className={`stripe ${i < stripes ? 'on' : ''}`} />)}
        </span>
      </div>
      <div className="belt-text">
        <strong>{label}: {belt.name} belt</strong>
        <small>{stripes} of 4 stripes · {toNext} to next stripe</small>
      </div>
    </div>
  )
}
