import { useEffect, useMemo, useRef, useState } from 'react'
import type { WordItem } from '../content/words'
import { tileSpeech } from '../content/words'
import { speak } from '../lib/speech'
import { useStore } from '../lib/store'
import { recordAnswer } from '../lib/progress'
import { timerSeconds } from '../lib/settings'
import { SpeakText } from '../components/SpeakText'
import { MicButton } from '../components/MicButton'
import { TimerBar } from '../components/TimerBar'
import { StepDots } from '../components/StepDots'
import { DuoBanner, useDuoTurn } from '../components/DuoBanner'
import { cheer, tryAgain } from '../components/feedback'

interface Tile { id: number; text: string }

function shuffled<T>(a: T[]) {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]] }
  return r
}

export function WordBuilder({ items, onFinish, endless = false, onNeedMore }: {
  items: WordItem[]
  onFinish: (correct: number) => void
  endless?: boolean
  onNeedMore?: () => WordItem[]
}) {
  const { settings, updateProgress } = useStore()
  const duoTurn = useDuoTurn()
  const [list, setList] = useState(items)
  const [index, setIndex] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const item = list[index]

  const bankStart = useMemo<Tile[]>(
    () => shuffled([...item.tiles, ...item.extras]).map((text, id) => ({ id, text })),
    [item],
  )
  const [placed, setPlaced] = useState<(Tile | null)[]>([])
  const [locked, setLocked] = useState<boolean[]>([])
  const [message, setMessage] = useState('')
  const [solved, setSolved] = useState(false)
  const [missed, setMissed] = useState(false)
  const [hinted, setHinted] = useState(false)
  const [hintTile, setHintTile] = useState<number | null>(null)
  const [timeUp, setTimeUp] = useState(false)
  const started = useRef(Date.now())

  useEffect(() => {
    setPlaced(item.tiles.map(() => null))
    setLocked(item.tiles.map(() => false))
    setMessage(''); setSolved(false); setMissed(false); setHinted(false); setHintTile(null); setTimeUp(false)
    started.current = Date.now()
    if (item.dictation && settings.autoReadAloud) {
      const t = setTimeout(() => speak(`Build the word: ${item.word}`, settings.speechRate), 300)
      return () => clearTimeout(t)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item])

  const usedIds = new Set(placed.filter(Boolean).map(t => t!.id))
  const bank = bankStart.filter(t => !usedIds.has(t.id))
  const secs = timerSeconds(settings.timer, 30)

  const place = (t: Tile) => {
    if (solved) return
    speak(tileSpeech(t.text), settings.speechRate)
    const slot = placed.findIndex(p => p === null)
    if (slot === -1) return
    const next = [...placed]; next[slot] = t
    setPlaced(next)
    setHintTile(null)
    if (next.every(Boolean)) check(next)
  }

  const unplace = (i: number) => {
    if (solved || locked[i]) return
    const next = [...placed]; next[i] = null
    setPlaced(next)
  }

  const check = (p: (Tile | null)[]) => {
    const built = p.map(t => t?.text ?? '').join('')
    if (built === item.word) {
      setSolved(true)
      setMessage(cheer())
      speak(item.word, settings.speechRate)
      const ok = !missed
      if (ok) setCorrectCount(c => c + 1)
      updateProgress(pr => recordAnswer(pr, 'reading', item.skill, ok, hinted, (Date.now() - started.current) / 1000))
      duoTurn(ok)
    } else {
      setMissed(true)
      setMessage(tryAgain())
      // Keep the right tiles in place, send the rest back.
      const keep = p.map((t, i) => t?.text === item.tiles[i])
      setLocked(keep)
      setTimeout(() => setPlaced(p.map((t, i) => (keep[i] ? t : null))), 700)
    }
  }

  const hint = () => {
    setHinted(true)
    const slot = placed.findIndex((t, i) => !t || t.text !== item.tiles[i])
    if (slot === -1) return
    const want = item.tiles[slot]
    const tile = bank.find(t => t.text === want) ?? bankStart.find(t => t.text === want)
    if (tile) setHintTile(tile.id)
    speak(`Break it into parts: ${item.tiles.join(', ')}. The next part is ${tileSpeech(want)}.`, settings.speechRate)
  }

  const onVoice = (alts: string[]) => {
    const said = alts.map(a => a.toLowerCase().replace(/[^a-z]/g, ''))
    if (said.includes(item.word)) setMessage(`You read it: “${item.word}”! Bonus spark ✨`)
    else setMessage(`I heard “${alts[0] ?? ''}”. Tap 🔊 to hear it, then try again.`)
  }

  const next = () => {
    if (index + 1 < list.length) { setIndex(index + 1); return }
    if (endless && onNeedMore) { setList(l => [...l, ...onNeedMore()]); setIndex(index + 1); return }
    onFinish(correctCount)
  }

  return (
    <div className="activity">
      <DuoBanner />
      {!endless && <StepDots total={list.length} done={index + (solved ? 1 : 0)} />}
      <div className="card">
        <SpeakText text={item.clue} auto={!item.dictation} />
        <div className="row center">
          <button className="btn ghost small" onClick={() => speak(item.word, settings.speechRate * 0.85)}>🔊 Hear the word</button>
        </div>
        {secs && !solved && <TimerBar seconds={secs} resetKey={item} onDone={() => setTimeUp(true)} />}
        {timeUp && !solved && <p className="gentle">Take your time. The coach can help if you want.</p>}

        <div className="slots">
          {placed.map((t, i) => (
            <button
              key={i}
              className={`slot ${t ? 'filled' : ''} ${locked[i] ? 'locked' : ''} ${solved ? 'solved' : ''}`}
              onClick={() => unplace(i)}
              aria-label={t ? `Remove ${t.text}` : 'Empty spot'}
            >{t?.text ?? ''}</button>
          ))}
        </div>

        {!solved && (
          <div className="bank">
            {bank.map(t => (
              <button key={t.id} className={`tile ${hintTile === t.id ? 'hint' : ''}`} onClick={() => place(t)}>{t.text}</button>
            ))}
          </div>
        )}

        <div className="feedback" aria-live="polite">{message}</div>

        <div className="row">
          {!solved && settings.coachHints && <button className="btn ghost" onClick={hint}>🧑‍🏫 Coach hint</button>}
          {solved && <MicButton label="Read it aloud" onAlternatives={onVoice} />}
          {solved && <button className="btn primary" onClick={next}>Next ➜</button>}
        </div>
      </div>
    </div>
  )
}
