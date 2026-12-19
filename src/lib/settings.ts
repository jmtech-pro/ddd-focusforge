// All settings live on this device only (localStorage). Nothing is sent anywhere.
export type GradeBand = 'K-2' | '3-5' | '6-8' | '9-12'
export const GRADE_BANDS: GradeBand[] = ['K-2', '3-5', '6-8', '9-12']
// True when band is at or above the lowest band a subject or course starts in.
export const bandAtLeast = (band: GradeBand, min: GradeBand) => GRADE_BANDS.indexOf(band) >= GRADE_BANDS.indexOf(min)
export type FontChoice = 'lexend' | 'opendyslexic' | 'system'
export type Tint = 'none' | 'cream' | 'blue' | 'green' | 'dark'
export type TimerMode = 'off' | 'standard' | '1.5x' | '2x'

export interface Settings {
  gradeBand: GradeBand
  font: FontChoice
  textSize: 1 | 1.25 | 1.5
  wideSpacing: boolean
  tint: Tint
  autoReadAloud: boolean
  speechRate: number
  voiceName: string // '' = best available
  voiceAnswers: boolean
  onDeviceSpeechOnly: boolean
  questionsPerRound: 3 | 5 | 10
  timer: TimerMode
  breakEveryMin: 0 | 5 | 10 | 15
  focusView: boolean
  coachHints: boolean
}

export const DEFAULT_SETTINGS: Settings = {
  gradeBand: '3-5',
  font: 'lexend',
  textSize: 1.25,
  wideSpacing: true,
  tint: 'cream',
  autoReadAloud: true,
  speechRate: 0.9,
  voiceName: '',
  voiceAnswers: true,
  onDeviceSpeechOnly: true, // high-privacy default
  questionsPerRound: 5,
  timer: 'off',
  breakEveryMin: 15,
  focusView: false,
  coachHints: true,
}

export type PresetName = 'Reading support' | 'Attention support' | 'Both'

export const PRESETS: Record<PresetName, Partial<Settings>> = {
  'Reading support': {
    font: 'opendyslexic', textSize: 1.5, wideSpacing: true, tint: 'cream',
    autoReadAloud: true, speechRate: 0.85, coachHints: true,
  },
  'Attention support': {
    questionsPerRound: 3, timer: 'off', breakEveryMin: 10, focusView: true, coachHints: true,
  },
  Both: {
    font: 'opendyslexic', textSize: 1.5, wideSpacing: true, tint: 'cream',
    autoReadAloud: true, speechRate: 0.85, questionsPerRound: 3, timer: 'off',
    breakEveryMin: 10, focusView: true, coachHints: true,
  },
}

const KEY = 'ff.settings.v1'

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) }
  } catch { /* ignore */ }
  return { ...DEFAULT_SETTINGS }
}

export function saveSettings(s: Settings) {
  localStorage.setItem(KEY, JSON.stringify(s))
}

export function timerSeconds(mode: TimerMode, base = 20): number | null {
  switch (mode) {
    case 'off': return null
    case 'standard': return base
    case '1.5x': return Math.round(base * 1.5)
    case '2x': return base * 2
  }
}
