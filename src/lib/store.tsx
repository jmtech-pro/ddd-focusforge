import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { loadSettings, saveSettings, type Settings } from './settings'
import { loadProgress, saveProgress, type Progress } from './progress'
import { setVoiceName } from './speech'

export interface Duo { on: boolean; names: [string, string]; turn: 0 | 1; teamScore: number }

interface Store {
  settings: Settings
  setSettings: (s: Settings) => void
  progress: Progress
  updateProgress: (fn: (p: Progress) => Progress) => void
  duo: Duo
  setDuo: (d: Duo) => void
}

const Ctx = createContext<Store | null>(null)

const DUO_KEY = 'ff.duo.v1'

export function StoreProvider({ children }: { children: ReactNode }) {
  const [settings, setSettingsState] = useState(loadSettings)
  const [progress, setProgress] = useState(loadProgress)
  const [duo, setDuoState] = useState<Duo>(() => {
    try {
      const raw = localStorage.getItem(DUO_KEY)
      if (raw) return { ...JSON.parse(raw), turn: 0, teamScore: 0 }
    } catch { /* ignore */ }
    return { on: false, names: ['Hero 1', 'Hero 2'], turn: 0, teamScore: 0 }
  })

  useEffect(() => { saveProgress(progress) }, [progress])

  // Apply reading settings to the whole page.
  useEffect(() => {
    const r = document.documentElement
    r.dataset.font = settings.font
    r.dataset.tint = settings.tint
    r.dataset.spacing = settings.wideSpacing ? 'wide' : 'normal'
    r.dataset.focus = settings.focusView ? 'on' : 'off'
    r.style.setProperty('--text-scale', String(settings.textSize))
    setVoiceName(settings.voiceName)
  }, [settings])

  const setSettings = (s: Settings) => { setSettingsState(s); saveSettings(s) }
  const setDuo = (d: Duo) => {
    setDuoState(d)
    localStorage.setItem(DUO_KEY, JSON.stringify({ on: d.on, names: d.names }))
  }

  return (
    <Ctx.Provider value={{ settings, setSettings, progress, updateProgress: fn => setProgress(p => fn(p)), duo, setDuo }}>
      {children}
    </Ctx.Provider>
  )
}

export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('StoreProvider missing')
  return s
}
