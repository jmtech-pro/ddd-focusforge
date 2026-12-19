import { useCallback, useEffect, useRef, useState } from 'react'

// A writing pad for mouse, pen (stylus) and touch. Everything stays in this browser tab.
// Points are stored as fractions of the pad width, so the drawing survives a resize or rotation.
interface Pt { x: number; y: number; p: number }
interface Stroke { color: string; size: number; erase: boolean; pts: Pt[] }

const COLORS = [
  { name: 'Black', value: '#1f2430' },
  { name: 'Blue', value: '#2f6fd6' },
  { name: 'Red', value: '#c62828' },
  { name: 'Green', value: '#2c8c5a' },
  { name: 'Purple', value: '#7b4bc4' },
]
const SIZES = [{ label: 'Thin', value: 3 }, { label: 'Medium', value: 6 }, { label: 'Thick', value: 11 }]

export type PadGuide = 'lines' | 'wide-lines' | 'blank'

export function HandwritingPad({ trace, guide = 'lines', aspect = 0.5, onInk }: {
  trace?: string // faint letter or word to trace over
  guide?: PadGuide
  aspect?: number // height / width
  onInk?: (hasInk: boolean) => void
}) {
  const wrap = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const strokes = useRef<Stroke[]>([])
  const current = useRef<Stroke | null>(null)
  const lastPen = useRef(0)
  const [width, setWidth] = useState(0)
  const [color, setColor] = useState(COLORS[0].value)
  const [size, setSize] = useState(SIZES[1].value)
  const [erase, setErase] = useState(false)
  const [count, setCount] = useState(0) // number of strokes, so buttons update
  const height = Math.round(width * aspect)

  const redraw = useCallback(() => {
    const c = canvas.current
    if (!c || !width) return
    const ctx = c.getContext('2d')!
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, c.width, c.height)
    const dpr = c.width / width
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    for (const s of strokes.current) drawStroke(ctx, s, width)
  }, [width])

  // Size the canvas to its box and to the screen's pixel density.
  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const ro = new ResizeObserver(() => setWidth(Math.floor(el.clientWidth)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  useEffect(() => {
    const c = canvas.current
    if (!c || !width) return
    const dpr = Math.min(window.devicePixelRatio || 1, 3)
    c.width = Math.round(width * dpr)
    c.height = Math.round(height * dpr)
    redraw()
  }, [width, height, redraw])

  const point = (e: PointerEvent | React.PointerEvent): Pt => {
    const r = canvas.current!.getBoundingClientRect()
    const pressure = e.pointerType === 'pen' ? (e.pressure || 0.5) : 0.5
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.width, p: pressure }
  }

  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'pen') lastPen.current = Date.now()
    // Palm rejection: ignore touch for a moment after a pen was used.
    if (e.pointerType === 'touch' && Date.now() - lastPen.current < 1500) return
    if (e.button > 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    current.current = { color, size, erase, pts: [point(e)] }
    const ctx = canvas.current!.getContext('2d')!
    drawStroke(ctx, current.current, width)
  }
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = current.current
    if (!s) return
    if (e.pointerType === 'pen') lastPen.current = Date.now()
    const events = typeof e.nativeEvent.getCoalescedEvents === 'function' ? e.nativeEvent.getCoalescedEvents() : []
    const ctx = canvas.current!.getContext('2d')!
    for (const ev of events.length ? events : [e.nativeEvent]) {
      const pt = point(ev)
      const prev = s.pts[s.pts.length - 1]
      s.pts.push(pt)
      drawSegment(ctx, s, prev, pt, width)
    }
  }
  const up = () => {
    if (!current.current) return
    strokes.current.push(current.current)
    current.current = null
    setCount(strokes.current.length)
    onInk?.(strokes.current.some(s => !s.erase))
  }

  const undo = () => { strokes.current.pop(); setCount(strokes.current.length); redraw(); onInk?.(strokes.current.some(s => !s.erase)) }
  const clear = () => { strokes.current = []; setCount(0); redraw(); onInk?.(false) }

  // Saves a picture to this device only, with a white background and the guide lines.
  const save = () => {
    const c = canvas.current
    if (!c) return
    const out = document.createElement('canvas')
    out.width = c.width; out.height = c.height
    const ctx = out.getContext('2d')!
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, out.width, out.height)
    ctx.drawImage(c, 0, 0)
    const a = document.createElement('a')
    a.href = out.toDataURL('image/png')
    a.download = `focusforge-writing-${new Date().toISOString().slice(0, 10)}.png`
    a.click()
  }

  return (
    <div className="pad">
      <div className="pad-tools">
        <div className="seg" role="group" aria-label="Ink color">
          {COLORS.map(c => (
            <button key={c.value} className={`swatch ${!erase && color === c.value ? 'on' : ''}`} style={{ ['--swatch' as string]: c.value }}
              aria-label={c.name} aria-pressed={!erase && color === c.value} onClick={() => { setColor(c.value); setErase(false) }} />
          ))}
        </div>
        <div className="seg" role="group" aria-label="Pen size">
          {SIZES.map(s => <button key={s.value} className={size === s.value ? 'on' : ''} onClick={() => setSize(s.value)}>{s.label}</button>)}
          <button className={erase ? 'on' : ''} aria-pressed={erase} onClick={() => setErase(e => !e)}>🧽 Eraser</button>
        </div>
      </div>
      <div ref={wrap} className="pad-box" style={{ height: height || undefined }}>
        <PadGuideLayer guide={guide} trace={trace} width={width} height={height} />
        <canvas
          ref={canvas}
          className="pad-canvas"
          style={{ width, height }}
          aria-label="Writing area. Write with a mouse, pen or finger."
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onLostPointerCapture={up}
          onContextMenu={e => e.preventDefault()}
        />
      </div>
      <div className="row pad-actions">
        <button className="btn ghost small" disabled={count === 0} onClick={undo}>↩️ Undo</button>
        <button className="btn ghost small" disabled={count === 0} onClick={clear}>🗑️ Clear</button>
        <button className="btn ghost small" disabled={count === 0} onClick={save}>💾 Save picture to this device</button>
      </div>
    </div>
  )
}

function PadGuideLayer({ guide, trace, width, height }: { guide: PadGuide; trace?: string; width: number; height: number }) {
  if (!width || !height) return null
  // Handwriting lines: top line, dashed middle line, baseline. Wide lines for tracing, narrow for writing.
  const rows = guide === 'wide-lines' ? 1 : guide === 'lines' ? Math.max(2, Math.round(height / 110)) : 0
  const rowH = rows ? height / rows : 0
  const pad = rowH * 0.18
  const traceSize = rowH * 0.62 / 0.72 // cap height of most fonts is about 0.72 em
  return (
    <svg className="pad-guide" width={width} height={height} aria-hidden>
      {Array.from({ length: rows }, (_, i) => {
        const top = i * rowH + pad, base = (i + 1) * rowH - pad, mid = (top + base) / 2
        return (
          <g key={i}>
            <line x1={0} x2={width} y1={top} y2={top} stroke="#9bb4d6" strokeWidth="1.5" />
            <line x1={0} x2={width} y1={mid} y2={mid} stroke="#9bb4d6" strokeWidth="1.5" strokeDasharray="8 7" />
            <line x1={0} x2={width} y1={base} y2={base} stroke="#d46a6a" strokeWidth="2" />
          </g>
        )
      })}
      {trace && rows > 0 && (
        <text x={width / 2} y={rowH - pad} textAnchor="middle" fontSize={traceSize} fill="#c9ced8" stroke="#aab1be" strokeWidth="1.5"
          strokeDasharray="6 6" style={{ fontFamily: "'Lexend', system-ui, sans-serif", letterSpacing: '0.08em' }}>{trace}</text>
      )}
    </svg>
  )
}

function lineWidth(s: Stroke, p: number, w: number) {
  const scale = w / 700 // a medium pen looks the same on a phone and a big screen
  const base = s.erase ? s.size * 3.5 : s.size
  return Math.max(1.2, base * scale * (0.55 + p * 0.9))
}

function style(ctx: CanvasRenderingContext2D, s: Stroke) {
  ctx.globalCompositeOperation = s.erase ? 'destination-out' : 'source-over'
  ctx.strokeStyle = s.color
  ctx.fillStyle = s.color
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
}

function drawSegment(ctx: CanvasRenderingContext2D, s: Stroke, a: Pt, b: Pt, w: number) {
  style(ctx, s)
  ctx.lineWidth = lineWidth(s, (a.p + b.p) / 2, w)
  ctx.beginPath()
  ctx.moveTo(a.x * w, a.y * w)
  ctx.lineTo(b.x * w, b.y * w)
  ctx.stroke()
}

function drawStroke(ctx: CanvasRenderingContext2D, s: Stroke, w: number) {
  const [first] = s.pts
  if (!first) return
  if (s.pts.length === 1) {
    style(ctx, s)
    ctx.beginPath()
    ctx.arc(first.x * w, first.y * w, lineWidth(s, first.p, w) / 2, 0, Math.PI * 2)
    ctx.fill()
    return
  }
  for (let i = 1; i < s.pts.length; i++) drawSegment(ctx, s, s.pts[i - 1], s.pts[i], w)
}
