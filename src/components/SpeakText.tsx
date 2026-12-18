import { useEffect, useMemo, useState } from 'react'
import { speak, stopSpeaking, canSpeak } from '../lib/speech'
import { useStore } from '../lib/store'

// Text that can be read aloud with word-by-word highlighting.
// Tapping any single word reads just that word.
export function SpeakText({ text, auto = false, big = false }: { text: string; auto?: boolean; big?: boolean }) {
  const { settings } = useStore()
  const [active, setActive] = useState<number | null>(null)
  const words = useMemo(() => {
    const out: { w: string; start: number }[] = []
    let idx = 0
    for (const w of text.split(/(\s+)/)) {
      if (w.trim()) out.push({ w, start: idx })
      idx += w.length
    }
    return out
  }, [text])

  const readAll = () => {
    speak(text, settings.speechRate, ci => {
      const i = words.findIndex((x, k) => ci >= x.start && (k === words.length - 1 || ci < words[k + 1].start))
      setActive(i)
    }, () => setActive(null))
  }

  useEffect(() => {
    if (auto && settings.autoReadAloud) {
      const t = setTimeout(readAll, 250)
      return () => { clearTimeout(t); stopSpeaking() }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, auto])

  return (
    <div className={`speak-text ${big ? 'big' : ''}`}>
      {canSpeak() && (
        <button className="icon-btn speaker" onClick={readAll} aria-label="Read aloud" title="Read aloud">🔊</button>
      )}
      <p>
        {words.map((x, i) => (
          <span key={i}>
            <span
              className={`word ${active === i ? 'active' : ''}`}
              onClick={() => speak(x.w.replace(/[^\w'’-]/g, ''), settings.speechRate * 0.85)}
            >{x.w}</span>{' '}
          </span>
        ))}
      </p>
    </div>
  )
}
