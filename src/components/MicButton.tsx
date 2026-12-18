import { useEffect, useRef, useState } from 'react'
import { listen, listenSupport, type ListenHandle, type ListenSupport } from '../lib/speech'
import { useStore } from '../lib/store'

// Voice answer button. Audio is turned into text by the browser and never stored by the app.
export function MicButton({ onAlternatives, label = 'Say it' }: { onAlternatives: (alts: string[]) => void; label?: string }) {
  const { settings } = useStore()
  const [support, setSupport] = useState<ListenSupport | null>(null)
  const [listening, setListening] = useState(false)
  const [note, setNote] = useState('')
  const handle = useRef<ListenHandle | null>(null)

  useEffect(() => { listenSupport().then(setSupport) }, [])
  useEffect(() => () => handle.current?.stop(), [])

  if (!settings.voiceAnswers || support === null || support === 'none') return null
  if (settings.onDeviceSpeechOnly && support !== 'on-device') {
    return null // Grown-ups see why in Settings; kids just tap instead.
  }

  const start = () => {
    if (listening) { handle.current?.stop(); return }
    setNote('')
    setListening(true)
    handle.current = listen(
      { onDevice: settings.onDeviceSpeechOnly },
      alts => onAlternatives(alts),
      err => {
        setListening(false)
        if (err === 'not-allowed') setNote('Microphone is blocked. A grown-up can allow it in the browser.')
        else if (err === 'no-speech') setNote("I didn't hear anything. Try again?")
        else if (err && err !== 'aborted') setNote('Voice didn’t work this time. You can tap instead.')
      },
    )
  }

  return (
    <span className="mic-wrap">
      <button className={`btn mic ${listening ? 'listening' : ''}`} onClick={start}>
        🎙️ {listening ? 'Listening…' : label}
      </button>
      {note && <span className="mic-note">{note}</span>}
    </span>
  )
}
