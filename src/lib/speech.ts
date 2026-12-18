// Speech helpers built on the browser's own Web Speech API.
// Read-aloud runs on the device. Voice answers are turned into text and never stored.

// Voice quality ranking. Natural (neural) voices sound far less robotic than the old system voices.
// Edge's "Online (Natural)" voices and Chrome's Google voices send only the text being read (app
// content such as a question) to Microsoft or Google to speak it. No child data is sent.
function voiceScore(v: SpeechSynthesisVoice): number {
  const n = v.name.toLowerCase()
  let s = 0
  if (/natural|neural/.test(n)) s += 100
  if (/premium|enhanced/.test(n)) s += 80
  if (/^google/.test(n)) s += 60
  if (/siri/.test(n)) s += 50
  if (/aria|jenny|guy|ava|andrew|emma|brian|samantha|ava|zoe|evan/.test(n)) s += 20
  if (v.lang === 'en-US') s += 10
  else if (v.lang.startsWith('en')) s += 5
  if (/david|zira|hazel|george/.test(n) && !/natural/.test(n)) s -= 30 // older robotic Windows voices
  return s
}

export function englishVoices(): SpeechSynthesisVoice[] {
  if (!('speechSynthesis' in window)) return []
  return speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith('en')).sort((a, b) => voiceScore(b) - voiceScore(a))
}

export function bestVoiceIsRobotic(): boolean {
  const best = englishVoices()[0]
  return !best || voiceScore(best) < 50
}

let chosenVoiceName = ''
export function setVoiceName(name: string) { chosenVoiceName = name }

// The app's default voice is Mark (Microsoft Mark on Windows) wherever it exists.
export function defaultVoice(): SpeechSynthesisVoice | null {
  const voices = englishVoices()
  return voices.find(v => /\bmark\b/i.test(v.name)) ?? voices[0] ?? null
}

function pickVoice(): SpeechSynthesisVoice | null {
  return englishVoices().find(v => v.name === chosenVoiceName) ?? defaultVoice()
}

export function onVoicesChanged(cb: () => void) {
  if (!('speechSynthesis' in window)) return () => {}
  speechSynthesis.addEventListener('voiceschanged', cb)
  return () => speechSynthesis.removeEventListener('voiceschanged', cb)
}

export const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window

export function speak(
  text: string,
  rate = 0.9,
  onBoundary?: (charIndex: number) => void,
  onEnd?: () => void,
) {
  if (!canSpeak()) { onEnd?.(); return }
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  const v = pickVoice()
  if (v) u.voice = v
  u.lang = v?.lang ?? 'en-US'
  u.rate = rate
  if (onBoundary) u.onboundary = e => { if (e.name === 'word' || e.name === undefined) onBoundary(e.charIndex) }
  u.onend = () => onEnd?.()
  u.onerror = () => onEnd?.()
  speechSynthesis.speak(u)
}

export function stopSpeaking() {
  if (canSpeak()) speechSynthesis.cancel()
}

// ---- Speech recognition ----
type Rec = {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  continuous: boolean
  processLocally?: boolean
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}

type RecCtor = (new () => Rec) & { available?: (opts: object) => Promise<string> }

function recCtor(): RecCtor | null {
  const w = window as unknown as Record<string, unknown>
  return (w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null) as RecCtor | null
}

export type ListenSupport = 'none' | 'cloud-only' | 'on-device'

let cachedSupport: ListenSupport | null = null

// Works out whether this browser can recognize speech on the device itself.
export async function listenSupport(): Promise<ListenSupport> {
  if (cachedSupport) return cachedSupport
  const C = recCtor()
  if (!C) return (cachedSupport = 'none')
  try {
    const probe = new C()
    if ('processLocally' in probe && typeof C.available === 'function') {
      const status = await C.available({ langs: ['en-US'], processLocally: true })
      if (status === 'available') return (cachedSupport = 'on-device')
    }
  } catch { /* fall through */ }
  return (cachedSupport = 'cloud-only')
}

export interface ListenHandle { stop: () => void }

export function listen(
  opts: { onDevice: boolean },
  onText: (alternatives: string[]) => void,
  onDone: (error?: string) => void,
): ListenHandle | null {
  const C = recCtor()
  if (!C) { onDone('not-supported'); return null }
  const r = new C()
  r.lang = 'en-US'
  r.interimResults = false
  r.maxAlternatives = 5
  r.continuous = false
  if (opts.onDevice) r.processLocally = true
  let finished = false
  r.onresult = e => {
    const res = e.results[0]
    const alts: string[] = []
    for (let i = 0; i < res.length; i++) alts.push(res[i].transcript.trim())
    onText(alts)
  }
  r.onerror = e => { if (!finished) { finished = true; onDone(e.error) } }
  r.onend = () => { if (!finished) { finished = true; onDone() } }
  try { r.start() } catch { onDone('start-failed'); return null }
  return { stop: () => { try { r.stop() } catch { /* ignore */ } } }
}

// Turns spoken numbers ("negative twelve", "twenty one", "7") into a number.
const SMALL: Record<string, number> = {
  zero: 0, oh: 0, one: 1, won: 1, two: 2, to: 2, too: 2, three: 3, four: 4, for: 4, five: 5, six: 6, seven: 7,
  eight: 8, ate: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15,
  sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
}
const TENS: Record<string, number> = {
  twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
}

export function parseSpokenNumber(text: string): number | null {
  const t = text.toLowerCase().replace(/[,]/g, '').replace(/−/g, '-').trim()
  const digits = t.match(/-?\d+(\.\d+)?/)
  if (digits) {
    const neg = /\b(negative|minus)\b/.test(t) && !digits[0].startsWith('-')
    return (neg ? -1 : 1) * Number(digits[0])
  }
  const words = t.split(/[\s-]+/)
  let neg = false
  let total = 0
  let current = 0
  let any = false
  for (const w of words) {
    if (w === 'negative' || w === 'minus') { neg = true; continue }
    if (w in SMALL) { current += SMALL[w]; any = true }
    else if (w in TENS) { current += TENS[w]; any = true }
    else if (w === 'hundred') { current = (current || 1) * 100; any = true }
    else if (w === 'thousand') { total += (current || 1) * 1000; current = 0; any = true }
  }
  if (!any) return null
  return (neg ? -1 : 1) * (total + current)
}
