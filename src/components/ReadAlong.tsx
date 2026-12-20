import { useEffect, useRef, useState } from 'react'
import { listen, listenSupport, speak, type ListenHandle, type ListenSupport } from '../lib/speech'
import { useStore } from '../lib/store'
import { matchHeard, normWord } from '../content/famous'

// "Your turn": the reader reads one sentence out loud. If voice answers are on and the browser
// can listen, the app shows which words it heard. Either way the reader can tap any word to hear it.
// Audio is turned into text by the browser and never stored.
export function ReadAlong({ sentence, onRead }: { sentence: string; onRead: () => void }) {
  const { settings } = useStore()
  const [support, setSupport] = useState<ListenSupport | null>(null)
  const [listening, setListening] = useState(false)
  const [hits, setHits] = useState<boolean[] | null>(null)
  const [note, setNote] = useState('')
  const handle = useRef<ListenHandle | null>(null)
  const words = sentence.split(/\s+/).filter(Boolean)

  useEffect(() => { listenSupport().then(setSupport) }, [])
  useEffect(() => () => handle.current?.stop(), [])

  const canListen = settings.voiceAnswers && support !== null && support !== 'none'
    && (!settings.onDeviceSpeechOnly || support === 'on-device')

  const start = () => {
    if (listening) { handle.current?.stop(); return }
    setNote(''); setHits(null); setListening(true)
    handle.current = listen(
      { onDevice: settings.onDeviceSpeechOnly },
      alts => {
        // Use whichever guess from the speech engine matches the most words.
        const best = alts.map(a => matchHeard(sentence, a)).sort((a, b) => count(b) - count(a))[0]
        if (!best) return
        setHits(best)
        const share = count(best) / best.length
        if (share >= 0.8) { setNote('Great reading! 🎉'); onRead() }
        else setNote('Nice try! Tap the words that are not green to hear them, then try again.')
      },
      err => {
        setListening(false)
        if (err === 'not-allowed') setNote('Microphone is blocked. A grown-up can allow it in the browser.')
        else if (err === 'no-speech') setNote("I didn't hear anything. Try again?")
        else if (err && err !== 'aborted') setNote('Voice didn’t work this time. You can still read it out loud.')
      },
    )
  }

  return (
    <div className="read-along">
      <p className="read-line">
        {words.map((w, i) => (
          <span key={i}>
            <button
              type="button"
              className={`word word-btn ${hits ? (hits[i] ? 'heard' : 'missed') : ''}`}
              onClick={() => speak(normWord(w) || w, settings.speechRate * 0.85)}
              aria-label={`Hear the word ${w}`}
            >{w}</button>{' '}
          </span>
        ))}
      </p>
      <div className="row">
        <button className="btn ghost small" onClick={() => speak(sentence, settings.speechRate * 0.9)}>🔊 Hear it first</button>
        {canListen
          ? <button className={`btn mic ${listening ? 'listening' : ''}`} onClick={start}>🎙️ {listening ? 'Listening…' : 'Read it to me'}</button>
          : <button className="btn primary" onClick={() => { setNote('Great reading! 🎉'); onRead() }}>✅ I read it out loud</button>}
      </div>
      {note && <p className="mic-note" role="status">{note}</p>}
    </div>
  )
}

const count = (h: boolean[]) => h.filter(Boolean).length
