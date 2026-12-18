import { useRef, useState } from 'react'
import { LESSONS, lessonItems, type Lesson } from '../content/words'
import { MATH_SKILLS, makeProblem } from '../content/math'
import { useStore } from '../lib/store'
import { addSession } from '../lib/progress'
import { SpeakText } from '../components/SpeakText'
import { WordBuilder } from './WordBuilder'
import { NumberDash } from './NumberDash'

function RoundDone({ correct, total, onAgain, onHome }: { correct: number; total: number; onAgain: () => void; onHome: () => void }) {
  return (
    <div className="card done">
      <h2>Round complete! 🎉</h2>
      <SpeakText text={`You got ${correct} out of ${total} on the first try. Every round makes your brain stronger.`} auto big />
      <div className="row">
        <button className="btn ghost" onClick={onHome}>Home</button>
        <button className="btn primary" onClick={onAgain}>Another round</button>
      </div>
    </div>
  )
}

export function ReadingPractice({ onHome }: { onHome: () => void }) {
  const { settings, updateProgress } = useStore()
  const lessons = LESSONS[settings.gradeBand]
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [phase, setPhase] = useState<'pick' | 'teach' | 'play' | 'done'>('pick')
  const [result, setResult] = useState(0)
  const [round, setRound] = useState(0)
  const started = useRef(Date.now())

  if (phase === 'pick' || !lesson) {
    return (
      <div className="screen">
        <h2>🧩 Word Builder</h2>
        <p className="sub">Pick a skill. Each one starts with a short lesson.</p>
        <div className="choice-list">
          {lessons.map(l => (
            <button key={l.skill} className="choice" onClick={() => { setLesson(l); setPhase('teach') }}>
              <strong>{l.title}</strong><small>Example: {l.example}</small>
            </button>
          ))}
        </div>
      </div>
    )
  }
  if (phase === 'teach') {
    return (
      <div className="screen">
        <div className="card teach">
          <h2>{lesson.title}</h2>
          <SpeakText text={lesson.teach} auto big />
          <div className="example">{lesson.example.split(' ').map((p, i) => <span key={i} className="tile static">{p}</span>)}</div>
          <button className="btn primary" onClick={() => { started.current = Date.now(); setPhase('play') }}>Start practice ➜</button>
        </div>
      </div>
    )
  }
  if (phase === 'play') {
    return (
      <WordBuilder
        key={round}
        items={lessonItems(lesson, settings.questionsPerRound)}
        onFinish={c => {
          setResult(c); setPhase('done')
          updateProgress(p => addSession(p, { date: new Date().toISOString(), mode: 'practice', area: 'reading', minutes: (Date.now() - started.current) / 60000, correct: c }))
        }}
      />
    )
  }
  return <RoundDone correct={result} total={settings.questionsPerRound} onHome={onHome} onAgain={() => { setRound(r => r + 1); started.current = Date.now(); setPhase('play') }} />
}

export function MathPractice({ onHome }: { onHome: () => void }) {
  const { settings, updateProgress } = useStore()
  const skills = MATH_SKILLS[settings.gradeBand]
  const [skill, setSkill] = useState<string | null>(null)
  const [phase, setPhase] = useState<'pick' | 'play' | 'done'>('pick')
  const [result, setResult] = useState(0)
  const [round, setRound] = useState(0)
  const started = useRef(Date.now())

  if (phase === 'pick' || !skill) {
    return (
      <div className="screen">
        <h2>🔢 Number Dash</h2>
        <p className="sub">Pick a skill.</p>
        <div className="choice-list">
          {skills.map(s => (
            <button key={s} className="choice" onClick={() => { setSkill(s); started.current = Date.now(); setPhase('play') }}>
              <strong>{s}</strong><small>{makeProblem(settings.gradeBand, undefined, s).prompt}</small>
            </button>
          ))}
          <button className="choice" onClick={() => { setSkill('mix'); started.current = Date.now(); setPhase('play') }}>
            <strong>Mix it up</strong><small>A bit of everything</small>
          </button>
        </div>
      </div>
    )
  }
  if (phase === 'play') {
    return (
      <NumberDash
        key={round}
        count={settings.questionsPerRound}
        make={() => makeProblem(settings.gradeBand, undefined, skill === 'mix' ? undefined : skill)}
        onFinish={c => {
          setResult(c); setPhase('done')
          updateProgress(p => addSession(p, { date: new Date().toISOString(), mode: 'practice', area: 'math', minutes: (Date.now() - started.current) / 60000, correct: c }))
        }}
      />
    )
  }
  return <RoundDone correct={result} total={settings.questionsPerRound} onHome={onHome} onAgain={() => { setRound(r => r + 1); started.current = Date.now(); setPhase('play') }} />
}
