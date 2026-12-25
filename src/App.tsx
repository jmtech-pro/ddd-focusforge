import { useEffect, useRef, useState } from 'react'
import { StoreProvider, useStore } from './lib/store'
import { stopSpeaking } from './lib/speech'
import { Home } from './screens/Home'
import { ReadingPractice, MathPractice } from './screens/Practice'
import { HyperfocusSetup, HyperfocusRun, HyperfocusReflect, type QuestConfig } from './screens/Hyperfocus'
import { GrownUps, type GrownUpsTab } from './screens/GrownUps'
import { Explore } from './screens/Explore'
import { Writing } from './screens/Writing'
import { Famous } from './screens/Famous'
import { Games } from './screens/Games'
import { ParentGate } from './components/ParentGate'
import { BreakOverlay } from './components/BreakOverlay'

export type Screen =
  | { name: 'home' }
  | { name: 'reading' }
  | { name: 'math' }
  | { name: 'explore' }
  | { name: 'writing' }
  | { name: 'famous' }
  | { name: 'games' }
  | { name: 'hf-setup' }
  | { name: 'hf-run'; quest: QuestConfig }
  | { name: 'hf-reflect'; quest: QuestConfig; correct: number; minutes: number }
  | { name: 'grownups'; tab?: GrownUpsTab }

function Shell() {
  const { settings } = useStore()
  const [screen, setScreen] = useState<Screen>({ name: 'home' })
  const [gate, setGate] = useState<Screen | null>(null)
  const [unlocked, setUnlocked] = useState(false)
  const [onBreak, setOnBreak] = useState(false)
  const activeSince = useRef(Date.now())

  // Coming back from "Continue with Google": open Grown-ups → Account (still behind the grown-up check).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    if (q.get('account') === '1') {
      window.history.replaceState(null, '', window.location.pathname)
      setGate({ name: 'grownups', tab: 'account' })
    }
  }, [])

  const go = (s: Screen) => {
    stopSpeaking()
    if (s.name === 'grownups' && !unlocked) { setGate(s); return }
    if (s.name !== 'grownups') setUnlocked(false)
    setScreen(s)
  }

  // Movement breaks: not during a hyperfocus quest, which has its own gentle landing.
  useEffect(() => {
    if (!settings.breakEveryMin) return
    const t = setInterval(() => {
      const inQuest = screen.name === 'hf-run'
      const due = Date.now() - activeSince.current >= settings.breakEveryMin * 60_000
      if (due && !inQuest && screen.name !== 'home' && screen.name !== 'grownups') setOnBreak(true)
    }, 5000)
    return () => clearInterval(t)
  }, [settings.breakEveryMin, screen.name])

  const home = () => go({ name: 'home' })

  return (
    <div className="app">
      {screen.name !== 'home' && screen.name !== 'hf-run' && (
        <nav className="top-nav"><button className="btn ghost small" onClick={home}>← Home</button></nav>
      )}
      <main>
        {screen.name === 'home' && <Home go={go} />}
        {screen.name === 'reading' && <ReadingPractice onHome={home} />}
        {screen.name === 'math' && <MathPractice onHome={home} />}
        {screen.name === 'explore' && <Explore onHome={home} onSuggest={() => go({ name: 'grownups', tab: 'ideas' })} />}
        {screen.name === 'writing' && <Writing onHome={home} />}
        {screen.name === 'famous' && <Famous />}
        {screen.name === 'games' && <Games onHome={home} />}
        {screen.name === 'hf-setup' && <HyperfocusSetup onStart={quest => go({ name: 'hf-run', quest })} />}
        {screen.name === 'hf-run' && (
          <HyperfocusRun quest={screen.quest} onEnd={(correct, minutes) => { activeSince.current = Date.now(); go({ name: 'hf-reflect', quest: screen.quest, correct, minutes }) }} />
        )}
        {screen.name === 'hf-reflect' && <HyperfocusReflect quest={screen.quest} correct={screen.correct} minutes={screen.minutes} onHome={home} />}
        {screen.name === 'grownups' && <GrownUps key={screen.tab ?? 'settings'} onHome={home} initialTab={screen.tab} />}
      </main>
      {gate && <ParentGate onCancel={() => setGate(null)} onPass={() => { setScreen(gate); setGate(null); setUnlocked(true) }} />}
      {onBreak && <BreakOverlay onDone={() => { setOnBreak(false); activeSince.current = Date.now() }} />}
    </div>
  )
}

export default function App() {
  return <StoreProvider><Shell /></StoreProvider>
}
