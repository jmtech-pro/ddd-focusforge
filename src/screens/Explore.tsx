import { useMemo, useRef, useState } from 'react'
import { quizzesFor, shuffled, subjectsFor, type Quiz, type QuizQuestion, type Subject } from '../content/subjects'
import { useStore } from '../lib/store'
import { addSession, recordAnswer } from '../lib/progress'
import { speak } from '../lib/speech'
import { SpeakText } from '../components/SpeakText'
import { StepDots } from '../components/StepDots'
import { DuoBanner, useDuoTurn } from '../components/DuoBanner'
import { cheer, tryAgain } from '../components/feedback'

// Explore subjects: pick a subject, hear a short lesson, then answer by tapping.
export function Explore({ onHome, onSuggest }: { onHome: () => void; onSuggest: () => void }) {
  const { settings, updateProgress } = useStore()
  const subjects = subjectsFor(settings.gradeBand)
  const [subject, setSubject] = useState<Subject | null>(null)
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [phase, setPhase] = useState<'subjects' | 'quizzes' | 'teach' | 'play' | 'done'>('subjects')
  const [result, setResult] = useState({ correct: 0, total: 0 })
  const [round, setRound] = useState(0)
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const started = useRef(Date.now())
  const play = (q: Quiz) => {
    setQuestions(shuffled(q.questions).slice(0, Math.min(settings.questionsPerRound, q.questions.length)))
    setRound(r => r + 1); started.current = Date.now(); setPhase('play')
  }

  if (phase === 'subjects' || !subject) {
    return (
      <div className="screen">
        <h2>🌎 Explore subjects</h2>
        <p className="sub">Pick a subject. Each one starts with a short lesson you can listen to.</p>
        <div className="subject-grid">
          {subjects.map(s => (
            <button key={s.id} className="subject-tile" style={{ ['--subject' as string]: s.color }} onClick={() => {
              setSubject(s)
              const qs = quizzesFor(s, settings.gradeBand)
              if (qs.length === 1) { setQuiz(qs[0]); setPhase('teach') } else setPhase('quizzes')
            }}>
              <span className="emoji">{s.emoji}</span>
              <strong>{s.name}</strong>
              <small>{s.blurb}</small>
            </button>
          ))}
        </div>
        <div className="card suggest-card">
          <p>Want a subject or lesson that isn't here yet? Ask a grown-up to send us the idea.</p>
          <button className="btn ghost small" onClick={onSuggest}>💡 Suggest an idea</button>
        </div>
      </div>
    )
  }

  if (phase === 'quizzes' || !quiz) {
    return (
      <div className="screen">
        <h2>{subject.emoji} {subject.name}</h2>
        <div className="choice-list">
          {quizzesFor(subject, settings.gradeBand).map(q => (
            <button key={q.title} className="choice" onClick={() => { setQuiz(q); setPhase('teach') }}>
              <strong>{q.title}</strong><small>{q.questions.length} questions</small>
            </button>
          ))}
        </div>
        <button className="link" onClick={() => setPhase('subjects')}>← All subjects</button>
      </div>
    )
  }

  if (phase === 'teach') {
    return (
      <div className="screen">
        <div className="card teach">
          <h2>{subject.emoji} {quiz.title}</h2>
          <SpeakText text={quiz.teach} auto big />
          <div className="row">
            <button className="btn ghost" onClick={() => setPhase('subjects')}>← Subjects</button>
            <button className="btn primary" onClick={() => play(quiz)}>Start ➜</button>
          </div>
        </div>
      </div>
    )
  }

  if (phase === 'play') {
    const count = questions.length
    return (
      <QuizRun
        key={round}
        questions={questions}
        skill={`${subject.name}: ${quiz.title}`}
        onFinish={correct => {
          setResult({ correct, total: count }); setPhase('done')
          updateProgress(p => addSession(p, { date: new Date().toISOString(), mode: 'practice', area: 'explore', minutes: (Date.now() - started.current) / 60000, correct }))
        }}
      />
    )
  }

  return (
    <div className="card done">
      <h2>Lesson complete! 🎉</h2>
      <SpeakText text={`You got ${result.correct} out of ${result.total} on the first try. Curious brains grow fast.`} auto big />
      <div className="row center">
        <button className="btn ghost" onClick={onHome}>Home</button>
        <button className="btn ghost" onClick={() => setPhase('subjects')}>Another subject</button>
        <button className="btn primary" onClick={() => quiz && play(quiz)}>Play again</button>
      </div>
    </div>
  )
}

function QuizRun({ questions, skill, onFinish }: { questions: QuizQuestion[]; skill: string; onFinish: (correct: number) => void }) {
  const { settings, updateProgress } = useStore()
  const duoTurn = useDuoTurn()
  const [index, setIndex] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [finished, setFinished] = useState<'solved' | 'revealed' | null>(null)
  const [message, setMessage] = useState('')
  const [correctCount, setCorrectCount] = useState(0)
  const started = useRef(Date.now())
  const q = questions[index]
  const right = q.choices[0]
  const choices = useMemo(() => shuffled(q.choices), [q])

  const answer = (c: string) => {
    if (finished || wrong.includes(c)) return
    const secs = (Date.now() - started.current) / 1000
    if (c === right) {
      const firstTry = wrong.length === 0
      if (firstTry) setCorrectCount(n => n + 1)
      setFinished('solved')
      const msg = cheer()
      setMessage(msg)
      speak(`${msg} ${q.explain}`, settings.speechRate)
      updateProgress(p => recordAnswer(p, 'explore', skill, firstTry, !firstTry, secs))
      duoTurn(firstTry)
      return
    }
    const w = [...wrong, c]
    setWrong(w)
    if (w.length >= Math.min(2, q.choices.length - 1)) {
      setFinished('revealed')
      setMessage(`The answer is: ${right}.`)
      speak(`The answer is ${right}. ${q.explain}`, settings.speechRate)
      updateProgress(p => recordAnswer(p, 'explore', skill, false, true, secs))
      duoTurn(false)
    } else {
      const msg = tryAgain()
      setMessage(msg)
      speak(msg, settings.speechRate)
    }
  }

  const next = () => {
    if (index + 1 >= questions.length) { onFinish(correctCount); return }
    setIndex(i => i + 1); setWrong([]); setFinished(null); setMessage(''); started.current = Date.now()
  }

  const readChoices = () => speak(choices.map((c, i) => `${'ABCD'[i]}. ${c}.`).join(' '), settings.speechRate)

  return (
    <div className="activity">
      <DuoBanner />
      <StepDots total={questions.length} done={index + (finished ? 1 : 0)} />
      <div className="card">
        <SpeakText key={index} text={q.q} auto big />
        <button className="link" onClick={readChoices}>🔊 Read the answers to me</button>
        <div className="answer-list">
          {choices.map((c, i) => {
            const state = finished && c === right ? 'right' : wrong.includes(c) ? 'wrong' : ''
            return (
              <button key={c} className={`answer ${state}`} disabled={!!finished || wrong.includes(c)} onClick={() => answer(c)}>
                <span className="answer-letter">{'ABCD'[i]}</span>{c}
              </button>
            )
          })}
        </div>
        <div className="feedback" aria-live="polite">{message}</div>
        {finished && <p className="explain">{q.explain}</p>}
        {finished && <div className="row center"><button className="btn primary" onClick={next}>Next ➜</button></div>}
      </div>
    </div>
  )
}
