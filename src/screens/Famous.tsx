import { useRef, useState } from 'react'
import { FAMOUS, FIELDS, FIELD_EMOJI, sentences, type FamousField, type FamousPerson } from '../content/famous'
import { useStore } from '../lib/store'
import { addSession, addXp } from '../lib/progress'
import { SpeakText } from '../components/SpeakText'
import { ReadAlong } from '../components/ReadAlong'

// Dyslexic superstars: 19 people from history and today who are dyslexic.
// Tap a person to hear their story, tap any word to hear it, then read it out loud yourself.
export function Famous() {
  const [field, setField] = useState<FamousField | 'All'>('All')
  const [person, setPerson] = useState<FamousPerson | null>(null)

  if (person) return <PersonStory person={person} onBack={() => setPerson(null)} />

  const list = field === 'All' ? FAMOUS : FAMOUS.filter(p => p.field === field)
  return (
    <div className="screen">
      <h2>🌟 Dyslexic superstars</h2>
      <SpeakText text="These people are dyslexic, just like lots of kids. Their brains work in a different way, and they did amazing things. Tap a person to hear their story." />
      <div className="field-filter" role="group" aria-label="Show people by field">
        {(['All', ...FIELDS] as const).map(f => (
          <button key={f} className={`chip-btn ${field === f ? 'on' : ''}`} aria-pressed={field === f} onClick={() => setField(f)}>
            {f === 'All' ? '⭐' : FIELD_EMOJI[f]} {f}
          </button>
        ))}
      </div>
      <div className="subject-grid">
        {list.map(p => (
          <button key={p.id} className="subject-tile famous-tile" onClick={() => setPerson(p)}>
            <span className="emoji">{p.emoji}</span>
            <strong>{p.name}</strong>
            <small>{p.oneLine}</small>
            <span className="chip">{FIELD_EMOJI[p.field]} {p.field}{p.years ? ` · ${p.years}` : ''}</span>
          </button>
        ))}
      </div>
      <p className="sub small-print">
        Everyone on this list has shared in public that they are dyslexic. We wrote these short stories ourselves.
      </p>
    </div>
  )
}

function PersonStory({ person, onBack }: { person: FamousPerson; onBack: () => void }) {
  const { updateProgress } = useStore()
  const parts = sentences(person.story)
  const [mode, setMode] = useState<'listen' | 'read'>('listen')
  const [i, setI] = useState(0)
  const [done, setDone] = useState<boolean[]>(() => parts.map(() => false))
  const started = useRef(Date.now())
  const allRead = done.every(Boolean)

  const markRead = () => {
    if (done[i]) return
    const next = done.map((d, k) => d || k === i)
    setDone(next)
    if (next.every(Boolean)) {
      updateProgress(p => addSession(addXp(p, 'reading'), {
        date: new Date().toISOString(), mode: 'practice', area: 'reading',
        minutes: (Date.now() - started.current) / 60000, correct: parts.length,
      }))
    }
  }

  return (
    <div className="screen">
      <div className="card teach">
        <h2>{person.emoji} {person.name}</h2>
        <p className="sub">{FIELD_EMOJI[person.field]} {person.field}{person.years ? ` · ${person.years}` : ''} · {person.oneLine}</p>

        <div className="row mode-tabs" role="tablist">
          <button role="tab" aria-selected={mode === 'listen'} className={`btn small ${mode === 'listen' ? 'primary' : 'ghost'}`} onClick={() => setMode('listen')}>🔊 Listen</button>
          <button role="tab" aria-selected={mode === 'read'} className={`btn small ${mode === 'read' ? 'primary' : 'ghost'}`} onClick={() => setMode('read')}>📖 I'll read it</button>
        </div>

        {mode === 'listen' ? (
          <>
            <SpeakText key={person.id} text={person.story} auto big />
            <p className="sub">Tap 🔊 to hear the whole story. Tap any word to hear just that word.</p>
          </>
        ) : (
          <>
            <p className="sub">Read one sentence out loud. Stuck on a word? Tap it to hear it.</p>
            <div className="steps-row" aria-label={`Sentence ${i + 1} of ${parts.length}`}>
              {parts.map((_, k) => (
                <button key={k} className={`step-dot ${k === i ? 'on' : ''} ${done[k] ? 'done' : ''}`} onClick={() => setI(k)} aria-label={`Sentence ${k + 1}${done[k] ? ', read' : ''}`}>{done[k] ? '✓' : k + 1}</button>
              ))}
            </div>
            <ReadAlong key={i} sentence={parts[i]} onRead={markRead} />
            <div className="row between">
              <button className="btn ghost small" disabled={i === 0} onClick={() => setI(i - 1)}>← Back</button>
              {i < parts.length - 1
                ? <button className="btn primary small" onClick={() => setI(i + 1)}>Next sentence ➜</button>
                : allRead && <strong>⭐ You read the whole story! You earned a reading point.</strong>}
            </div>
          </>
        )}

        <div className="row">
          <button className="btn ghost" onClick={onBack}>← All superstars</button>
        </div>
      </div>
    </div>
  )
}
