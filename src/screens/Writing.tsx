import { useRef, useState } from 'react'
import { LETTER_TIPS, PROMPTS, TRACE_SETS, type WritingPrompt } from '../content/writing'
import { useStore } from '../lib/store'
import { addSession, addXp } from '../lib/progress'
import { speak } from '../lib/speech'
import { SpeakText } from '../components/SpeakText'
import { HandwritingPad } from '../components/HandwritingPad'
import { cheer } from '../components/feedback'

type Mode = 'menu' | 'trace' | 'prompt' | 'free' | 'done'
type TraceSet = keyof typeof TRACE_SETS

// Writing Studio: trace letters, or answer a prompt by hand (mouse, pen, touch) or by typing.
// Nothing written here leaves the device. It is not saved unless a grown-up saves a picture.
export function Writing({ onHome }: { onHome: () => void }) {
  const { settings, updateProgress } = useStore()
  const band = settings.gradeBand
  const young = band === 'K-2' || band === '3-5'
  const [mode, setMode] = useState<Mode>('menu')
  const [prompt, setPrompt] = useState<WritingPrompt | null>(null)
  const [traceSet, setTraceSet] = useState<TraceSet>('letters')
  const started = useRef(Date.now())

  const finish = () => {
    updateProgress(p => addSession(addXp(p, 'writing'), { date: new Date().toISOString(), mode: 'practice', area: 'writing', minutes: (Date.now() - started.current) / 60000, correct: 1 }))
    setMode('done')
  }
  const begin = (m: Mode, p?: WritingPrompt) => { setPrompt(p ?? null); started.current = Date.now(); setMode(m) }

  if (mode === 'menu') {
    return (
      <div className="screen">
        <h2>✍️ Writing Studio</h2>
        <SpeakText text="Write with a mouse, a pen or your finger. Or type if you like. Your writing stays on this device." auto />
        <div className="choice-list">
          {young && (
            <button className="choice" onClick={() => begin('trace')}>
              <strong>✏️ Trace letters and words</strong><small>Follow the dotted shapes on handwriting lines</small>
            </button>
          )}
          {PROMPTS[band].map(p => (
            <button key={p.title} className="choice" onClick={() => begin('prompt', p)}>
              <strong>📝 {p.title}</strong><small>{p.prompt}</small>
            </button>
          ))}
          <button className="choice" onClick={() => begin('free')}>
            <strong>🎨 Free write or draw</strong><small>A blank page for anything</small>
          </button>
        </div>
      </div>
    )
  }

  if (mode === 'trace') return <TraceMode set={traceSet} onSet={setTraceSet} onDone={finish} onBack={() => setMode('menu')} />

  if (mode === 'prompt' || mode === 'free') {
    return <Compose prompt={mode === 'prompt' ? prompt : null} wide={!young} onDone={finish} onBack={() => setMode('menu')} />
  }

  return (
    <div className="card done">
      <h2>Nice writing! ✍️</h2>
      <SpeakText text="Every time you write, your ideas get stronger. You earned a writing point." auto big />
      <div className="row center">
        <button className="btn ghost" onClick={onHome}>Home</button>
        <button className="btn primary" onClick={() => setMode('menu')}>Write more</button>
      </div>
    </div>
  )
}

function TraceMode({ set, onSet, onDone, onBack }: { set: TraceSet; onSet: (s: TraceSet) => void; onDone: () => void; onBack: () => void }) {
  const { settings } = useStore()
  const items = TRACE_SETS[set]
  const [i, setI] = useState(0)
  const [ink, setInk] = useState(false)
  const [traced, setTraced] = useState(0)
  const item = items[i % items.length]
  const say = (t: string) => speak(t, settings.speechRate)
  const tip = LETTER_TIPS[item]

  const next = () => {
    say(cheer())
    setTraced(n => n + 1)
    setI(n => (n + 1) % items.length)
    setInk(false)
  }

  return (
    <div className="activity">
      <div className="seg">
        {([['letters', 'ABC'], ['lower', 'abc'], ['numbers', '123'], ['words', 'Words']] as [TraceSet, string][]).map(([k, label]) => (
          <button key={k} className={set === k ? 'on' : ''} onClick={() => { onSet(k); setI(0); setInk(false) }}>{label}</button>
        ))}
      </div>
      <div className="card">
        <div className="row between trace-head">
          <h3 style={{ margin: 0 }}>Trace: <span className="trace-big">{item}</span></h3>
          <button className="icon-btn" aria-label="Say it" onClick={() => say(set === 'words' ? item : `${item}. ${tip ?? ''}`)}>🔊</button>
        </div>
        {tip && <p className="sub small">{tip}</p>}
        {/* Remount the pad for each item so the page starts clean. */}
        <HandwritingPad key={`${set}-${i}`} trace={item} guide="wide-lines" aspect={set === 'words' ? 0.32 : 0.45} onInk={setInk} />
        <div className="row">
          <button className="btn ghost" onClick={() => { setI(n => (n + items.length - 1) % items.length); setInk(false) }}>← Back</button>
          <button className="btn primary" disabled={!ink} onClick={next}>Next ➜</button>
          {traced >= 3 && <button className="btn ghost" onClick={onDone}>I'm done ✓</button>}
          <button className="link" onClick={onBack}>All writing</button>
        </div>
      </div>
    </div>
  )
}

function Compose({ prompt, wide, onDone, onBack }: { prompt: WritingPrompt | null; wide: boolean; onDone: () => void; onBack: () => void }) {
  const { settings } = useStore()
  const [input, setInput] = useState<'draw' | 'type'>(wide ? 'type' : 'draw')
  const [text, setText] = useState('')
  const [ink, setInk] = useState(false)
  const [planOpen, setPlanOpen] = useState(true)
  const [plan, setPlan] = useState<string[]>(() => prompt?.plan?.map(() => '') ?? [])
  const words = text.trim() ? text.trim().split(/\s+/).length : 0
  const ready = words >= 3 || ink

  return (
    <div className="activity">
      <div className="card">
        {prompt ? (
          <>
            <h3 style={{ marginTop: 0 }}>📝 {prompt.title}</h3>
            <SpeakText text={prompt.prompt} auto big />
          </>
        ) : <h3 style={{ marginTop: 0 }}>🎨 Free write or draw</h3>}

        {prompt?.plan && (
          <div className="plan">
            <button className="link" onClick={() => setPlanOpen(o => !o)}>{planOpen ? '▾' : '▸'} Plan it first (optional)</button>
            {planOpen && (
              <ol className="plan-list">
                {prompt.plan.map((step, k) => (
                  <li key={step}>
                    <label>{step}
                      <input value={plan[k] ?? ''} maxLength={200} placeholder="A few words is fine"
                        onChange={e => setPlan(p => p.map((v, j) => (j === k ? e.target.value : v)))} />
                    </label>
                  </li>
                ))}
              </ol>
            )}
          </div>
        )}

        <div className="seg" role="group" aria-label="How do you want to write?">
          <button className={input === 'draw' ? 'on' : ''} onClick={() => setInput('draw')}>✏️ Write by hand</button>
          <button className={input === 'type' ? 'on' : ''} onClick={() => setInput('type')}>⌨️ Type</button>
        </div>

        {/* The pad stays mounted while typing, so switching back keeps the drawing. */}
        <div style={{ display: input === 'draw' ? undefined : 'none' }}>
          <p className="sub small">Use a mouse, a pen (stylus) or your finger.</p>
          <HandwritingPad guide={prompt ? 'lines' : 'blank'} aspect={wide ? 0.75 : 0.6} onInk={setInk} />
        </div>
        {input === 'type' && (
          <div className="type-box">
            <textarea rows={wide ? 12 : 6} value={text} spellCheck autoCapitalize="sentences" aria-label="Your writing"
              onChange={e => setText(e.target.value)} placeholder="Start writing here…" />
            <div className="row between">
              <small className="sub">{words} {words === 1 ? 'word' : 'words'}</small>
              <button className="btn ghost small" disabled={!words} onClick={() => speak(text, settings.speechRate)}>🔊 Read it back to me</button>
            </div>
          </div>
        )}

        <div className="row">
          <button className="btn ghost" onClick={onBack}>← All writing</button>
          <button className="btn primary" disabled={!ready} onClick={onDone}>I'm done ✓</button>
        </div>
      </div>
    </div>
  )
}
