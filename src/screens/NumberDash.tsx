import { useEffect, useRef, useState } from 'react'
import type { MathProblem } from '../content/math'
import { speak, parseSpokenNumber } from '../lib/speech'
import { useStore } from '../lib/store'
import { recordAnswer } from '../lib/progress'
import { timerSeconds } from '../lib/settings'
import { SpeakText } from '../components/SpeakText'
import { MicButton } from '../components/MicButton'
import { TimerBar } from '../components/TimerBar'
import { StepDots } from '../components/StepDots'
import { MathVisual } from '../components/MathVisual'
import { DuoBanner, useDuoTurn } from '../components/DuoBanner'
import { cheer, tryAgain } from '../components/feedback'

export function NumberDash({ make, count, onFinish, endless = false }: {
  make: () => MathProblem
  count: number
  onFinish: (correct: number) => void
  endless?: boolean
}) {
  const { settings, updateProgress } = useStore()
  const duoTurn = useDuoTurn()
  const [problem, setProblem] = useState(make)
  const [index, setIndex] = useState(0)
  const [entry, setEntry] = useState('')
  const [tries, setTries] = useState(0)
  const [stepsShown, setStepsShown] = useState(0)
  const [solved, setSolved] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [message, setMessage] = useState('')
  const [correctCount, setCorrectCount] = useState(0)
  const [timeUp, setTimeUp] = useState(false)
  const [showVisual, setShowVisual] = useState(true)
  const started = useRef(Date.now())

  useEffect(() => {
    setEntry(''); setTries(0); setStepsShown(0); setSolved(false); setRevealed(false); setMessage(''); setTimeUp(false)
    started.current = Date.now()
  }, [problem])

  const secs = timerSeconds(settings.timer, 20)
  const spokenPrompt = problem.story ?? problem.prompt.replace('×', 'times').replace('÷', 'divided by').replace('−', 'minus').replace('= ?', 'equals what?').replace(':', ' to ')

  const submit = (value: number) => {
    if (solved || revealed) return
    if (Math.abs(value - problem.answer) < 1e-9) {
      setSolved(true)
      const ok = tries === 0
      if (ok) setCorrectCount(c => c + 1)
      const c = cheer()
      setMessage(c)
      speak(`${c} The answer is ${problem.answer}.`, settings.speechRate)
      updateProgress(p => recordAnswer(p, 'math', problem.skill, ok, stepsShown > 0, (Date.now() - started.current) / 1000))
      duoTurn(ok)
    } else {
      const t = tries + 1
      setTries(t)
      setEntry('')
      if (t >= 3) {
        setRevealed(true)
        setStepsShown(problem.steps.length)
        setMessage(`The answer is ${problem.answer}. Let's look at how, then keep going.`)
        speak(`The answer is ${problem.answer}. ${problem.steps.join(' ')}`, settings.speechRate)
        updateProgress(p => recordAnswer(p, 'math', problem.skill, false, true, (Date.now() - started.current) / 1000))
        duoTurn(false)
      } else {
        setMessage(tryAgain())
        if (t === 2 && settings.coachHints && stepsShown === 0) showStep()
      }
    }
  }

  const showStep = () => {
    const n = Math.min(stepsShown + 1, problem.steps.length)
    setStepsShown(n)
    speak(problem.steps[n - 1], settings.speechRate)
  }

  const press = (k: string) => {
    if (k === '⌫') setEntry(e => e.slice(0, -1))
    else if (k === '−') setEntry(e => (e.startsWith('-') ? e.slice(1) : '-' + e))
    else if (entry.length < 6) setEntry(e => e + k)
  }

  const onVoice = (alts: string[]) => {
    for (const a of alts) {
      const n = parseSpokenNumber(a)
      if (n !== null) { setEntry(String(n)); submit(n); return }
    }
    setMessage(`I heard “${alts[0] ?? ''}”. Try saying just the number.`)
  }

  const next = () => {
    if (endless || index + 1 < count) { setIndex(i => i + 1); setProblem(make()); return }
    onFinish(correctCount)
  }

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '−', '0', '⌫']

  return (
    <div className="activity">
      <DuoBanner />
      {!endless && <StepDots total={count} done={index + (solved || revealed ? 1 : 0)} />}
      <div className="card">
        {problem.story && <SpeakText text={problem.story} auto />}
        {!problem.story && <SpeakAuto text={spokenPrompt} rate={settings.speechRate} enabled={settings.autoReadAloud} />}
        <div className="math-prompt">
          {problem.prompt}
          {!problem.story && <button className="icon-btn" aria-label="Read aloud" onClick={() => speak(spokenPrompt, settings.speechRate)}>🔊</button>}
        </div>
        {secs && !solved && !revealed && <TimerBar seconds={secs} resetKey={problem} onDone={() => setTimeUp(true)} />}
        {timeUp && !solved && !revealed && <p className="gentle">No rush. Want the coach?</p>}

        {problem.visual.kind !== 'none' && (
          <div className="visual-wrap">
            {showVisual && <MathVisual v={problem.visual} />}
            <button className="link" onClick={() => setShowVisual(s => !s)}>{showVisual ? 'Hide picture' : 'Show picture'}</button>
          </div>
        )}

        {stepsShown > 0 && (
          <ol className="coach-steps">
            {problem.steps.slice(0, stepsShown).map((s, i) => <li key={i}>{s}</li>)}
          </ol>
        )}

        {!solved && !revealed && (
          <>
            <div className="entry" aria-live="polite">{entry || ' '}</div>
            <div className="numpad">
              {keys.map(k => <button key={k} className="key" onClick={() => press(k)} aria-label={k === '⌫' ? 'Delete' : k === '−' ? 'Negative' : k}>{k}</button>)}
            </div>
          </>
        )}

        <div className="feedback" aria-live="polite">{message}</div>

        <div className="row">
          {!solved && !revealed && (
            <>
              <button className="btn primary" disabled={!entry || entry === '-'} onClick={() => submit(Number(entry))}>Check ✓</button>
              <MicButton onAlternatives={onVoice} />
              {settings.coachHints && stepsShown < problem.steps.length && <button className="btn ghost" onClick={showStep}>🧑‍🏫 Coach step</button>}
            </>
          )}
          {(solved || revealed) && <button className="btn primary" onClick={next}>Next ➜</button>}
        </div>
      </div>
    </div>
  )
}

function SpeakAuto({ text, rate, enabled }: { text: string; rate: number; enabled: boolean }) {
  useEffect(() => {
    if (!enabled) return
    const t = setTimeout(() => speak(text, rate), 250)
    return () => clearTimeout(t)
  }, [text, rate, enabled])
  return null
}
