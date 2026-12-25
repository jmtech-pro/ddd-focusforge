import { Forum } from './Forum'
import { useEffect, useState } from 'react'
import { useStore } from '../lib/store'
import { PRESETS, type PresetName, type Settings } from '../lib/settings'
import { AREA_ICON, emptyProgress, toCsv } from '../lib/progress'
import { listenSupport, englishVoices, defaultVoice, bestVoiceIsRobotic, onVoicesChanged, speak, type ListenSupport } from '../lib/speech'
import { BeltBadge } from '../components/BeltBadge'
import { Account } from './Account'
import { Requests } from './Requests'
import { Story } from './Story'

type Opt<T> = { value: T; label: string }

function Choice<K extends keyof Settings>({ label, k, options, help }: { label: string; k: K; options: Opt<Settings[K]>[]; help?: string }) {
  const { settings, setSettings } = useStore()
  return (
    <div className="setting">
      <div className="setting-label">{label}{help && <small>{help}</small>}</div>
      <div className="seg">
        {options.map(o => (
          <button key={String(o.value)} className={settings[k] === o.value ? 'on' : ''} onClick={() => setSettings({ ...settings, [k]: o.value })}>{o.label}</button>
        ))}
      </div>
    </div>
  )
}

const onOff: Opt<boolean>[] = [{ value: true, label: 'On' }, { value: false, label: 'Off' }]

export type GrownUpsTab = 'settings' | 'progress' | 'ideas' | 'forum' | 'account' | 'privacy' | 'story'

export function GrownUps({ onHome, initialTab = 'settings' }: { onHome: () => void; initialTab?: GrownUpsTab }) {
  const { settings, setSettings, progress, updateProgress } = useStore()
  const [tab, setTab] = useState<GrownUpsTab>(initialTab)
  const [support, setSupport] = useState<ListenSupport | null>(null)
  useEffect(() => { listenSupport().then(setSupport) }, [])

  const applyPreset = (p: PresetName) => setSettings({ ...settings, ...PRESETS[p] })

  const exportCsv = () => {
    const blob = new Blob([toCsv(progress)], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `focusforge-progress-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const skills = Object.values(progress.skills).sort((a, b) => b.attempts - a.attempts)
  const recent = [...progress.sessions].reverse().slice(0, 15)

  return (
    <div className="screen grownups">
      <div className="row between">
        <h2>🔒 Grown-ups</h2>
        <button className="btn ghost" onClick={onHome}>Done</button>
      </div>
      <div className="seg tabs">
        <button className={tab === 'settings' ? 'on' : ''} onClick={() => setTab('settings')}>Accommodations</button>
        <button className={tab === 'progress' ? 'on' : ''} onClick={() => setTab('progress')}>Progress</button>
        <button className={tab === 'ideas' ? 'on' : ''} onClick={() => setTab('ideas')}>Ideas</button>
        <button className={tab === 'forum' ? 'on' : ''} onClick={() => setTab('forum')}>Teacher forum</button>
        <button className={tab === 'account' ? 'on' : ''} onClick={() => setTab('account')}>Account</button>
        <button className={tab === 'story' ? 'on' : ''} onClick={() => setTab('story')}>Our story</button>
        <button className={tab === 'privacy' ? 'on' : ''} onClick={() => setTab('privacy')}>Privacy</button>
      </div>

      {tab === 'settings' && (
        <div className="card">
          <p className="sub">Match these to the supports in your child's IEP or 504 plan. Start with a preset, then fine-tune.</p>
          <div className="row wrap">
            {(Object.keys(PRESETS) as PresetName[]).map(p => <button key={p} className="btn ghost" onClick={() => applyPreset(p)}>Preset: {p}</button>)}
          </div>
          <h3>Level</h3>
          <Choice label="Grade band" k="gradeBand" options={[{ value: 'K-2', label: 'K-2' }, { value: '3-5', label: '3-5' }, { value: '6-8', label: '6-8' }, { value: '9-12', label: '9-12' }]} />
          <h3>Reading supports</h3>
          <Choice label="Font" k="font" help="OpenDyslexic and Lexend are designed for easier reading" options={[{ value: 'lexend', label: 'Lexend' }, { value: 'opendyslexic', label: 'OpenDyslexic' }, { value: 'system', label: 'Standard' }]} />
          <Choice label="Text size" k="textSize" options={[{ value: 1, label: 'Normal' }, { value: 1.25, label: 'Large' }, { value: 1.5, label: 'Extra large' }]} />
          <Choice label="Wide letter and line spacing" k="wideSpacing" options={onOff} />
          <Choice label="Background tint" k="tint" options={[{ value: 'none', label: 'White' }, { value: 'cream', label: 'Cream' }, { value: 'blue', label: 'Blue' }, { value: 'green', label: 'Green' }, { value: 'dark', label: 'Dark' }]} />
          <Choice label="Read questions aloud automatically" k="autoReadAloud" options={onOff} />
          <VoicePicker />
          <Choice label="Voice speed" k="speechRate" options={[{ value: 0.75, label: 'Slow' }, { value: 0.9, label: 'Medium' }, { value: 1.05, label: 'Fast' }]} />
          <h3>Answering</h3>
          <Choice label="Voice answers (oral responses)" k="voiceAnswers" options={onOff} />
          <Choice
            label="Speech stays on this device only"
            k="onDeviceSpeechOnly"
            help={support === 'on-device' ? 'This browser supports on-device speech.' : support === 'cloud-only' ? 'This browser sends speech to its maker (such as Google or Apple) to recognize it. Turn this off only if you are OK with that.' : support === 'none' ? 'This browser has no speech recognition. Tapping works everywhere.' : ''}
            options={onOff}
          />
          <h3>Attention supports</h3>
          <Choice label="Questions per round (reduced items)" k="questionsPerRound" options={[{ value: 3, label: '3' }, { value: 5, label: '5' }, { value: 10, label: '10' }]} />
          <Choice label="Timer (extended time)" k="timer" help="The timer never takes points away. When it runs out, it offers help." options={[{ value: 'off', label: 'Off' }, { value: 'standard', label: 'Standard' }, { value: '1.5x', label: '1.5x time' }, { value: '2x', label: '2x time' }]} />
          <Choice label="Movement breaks (frequent breaks)" k="breakEveryMin" options={[{ value: 0, label: 'Off' }, { value: 5, label: 'Every 5 min' }, { value: 10, label: '10 min' }, { value: 15, label: '15 min' }]} />
          <Choice label="Focus view (reduced distraction, no animations)" k="focusView" options={onOff} />
          <Choice label="Coach hints (step-by-step help)" k="coachHints" options={onOff} />
        </div>
      )}

      {tab === 'progress' && (
        <div className="card">
          <div className="belts">
            <BeltBadge xp={progress.xp.reading} label="Reading" />
            <BeltBadge xp={progress.xp.math} label="Math" />
            <BeltBadge xp={progress.xp.explore} label="Explore" />
            <BeltBadge xp={progress.xp.writing} label="Writing" />
          </div>
          <h3>Skills</h3>
          {skills.length === 0 ? <p className="sub">No practice yet.</p> : (
            <table className="data">
              <thead><tr><th>Skill</th><th>Tries</th><th>First-try correct</th><th>Hints</th><th>Avg seconds</th></tr></thead>
              <tbody>
                {skills.map(s => (
                  <tr key={s.area + s.skill}>
                    <td>{AREA_ICON[s.area] ?? ''} {s.skill}</td>
                    <td>{s.attempts}</td>
                    <td>{Math.round((100 * s.correct) / s.attempts)}%</td>
                    <td>{s.hints}</td>
                    <td>{Math.round(s.seconds / s.attempts)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <h3>Recent sessions</h3>
          {recent.length === 0 ? <p className="sub">No sessions yet.</p> : (
            <table className="data">
              <thead><tr><th>Date</th><th>Type</th><th>Minutes</th><th>Correct</th><th>Focus</th></tr></thead>
              <tbody>
                {recent.map((s, i) => (
                  <tr key={i}>
                    <td>{new Date(s.date).toLocaleDateString()}</td>
                    <td>{s.mode === 'hyperfocus' ? `⚡ ${s.theme}` : s.area}</td>
                    <td>{s.minutes.toFixed(1)}</td>
                    <td>{s.correct}</td>
                    <td>{s.focusRating ? `${s.focusRating}/5` : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <div className="row wrap">
            <button className="btn primary" onClick={exportCsv}>Download progress (CSV) for IEP meetings</button>
            <button className="btn ghost danger" onClick={() => { if (window.confirm('Erase all progress on this device?')) updateProgress(() => emptyProgress()) }}>Erase progress</button>
          </div>
        </div>
      )}

      {tab === 'ideas' && <Requests onNeedAccount={() => setTab('account')} onForum={() => setTab('forum')} />}
      {tab === 'forum' && <Forum onNeedAccount={() => setTab('account')} />}

      {tab === 'account' && <Account />}

      {tab === 'story' && <Story onIdeas={() => setTab('ideas')} />}

      {tab === 'privacy' && (
        <div className="card privacy">
          <h3>What FocusForge keeps</h3>
          <ul>
            <li>Settings and kids' progress are saved in this browser, on this device only.</li>
            <li>Accounts are optional and for grown-ups only. An account stores the grown-up's email, a scrambled (hashed) password, their role, and whether they want update emails. Nothing about the child is stored on our servers.</li>
            <li>If a grown-up uses Continue with Google, FocusForge asks Google only for their email address. No contacts, files or profile details.</li>
            <li>No names, photos, locations or voice recordings of children are collected.</li>
            <li>Writing Studio drawings and typed writing stay on this device. Nothing a child writes or draws is sent anywhere. A grown-up can save a picture of it to the device.</li>
            <li>Grown-ups with an account can post in the Teacher forum. Posts show only the poster's role (teacher, parent or grown-up), never a name or email. Please never post student names.</li>
            <li>Grown-ups with an account can send ideas and vote on them. An idea stores its text and which account sent it. Only the FocusForge team sees who sent it. Ideas on the public board never show a name or email.</li>
            <li>Update emails are opt-in, and every email has a one-click unsubscribe link. Deleting the account erases it right away.</li>
            <li>No ads, no trackers, no analytics, no chat, and and no links out of the app on learner screens.</li>
            <li>Voice answers are turned into text by the browser and thrown away. With "Speech stays on this device only" on, voice works only where the browser can do it on the device.</li>
            <li>Clearing the browser's site data erases everything. You can also erase progress on the Progress tab.</li>
          </ul>
        </div>
      )}
    </div>
  )
}

function VoicePicker() {
  const { settings, setSettings } = useStore()
  const [, bump] = useState(0)
  useEffect(() => onVoicesChanged(() => bump(n => n + 1)), [])
  const voices = englishVoices()
  if (voices.length === 0) return null
  const current = voices.find(v => v.name === settings.voiceName)?.name ?? ''
  return (
    <div className="setting">
      <div className="setting-label">Reading voice
        <small>Voices marked Natural, Enhanced or Google sound the most human.</small>
      </div>
      <div className="row voice-row">
        <select value={current} onChange={e => setSettings({ ...settings, voiceName: e.target.value })} aria-label="Reading voice">
          <option value="">Default ({(defaultVoice() ?? voices[0]).name.replace(/^Microsoft /, '')})</option>
          {voices.map(v => <option key={v.name} value={v.name}>{v.name.replace(/^Microsoft /, '')}</option>)}
        </select>
        <button className="btn ghost small" onClick={() => speak("Hi! I'm your FocusForge reading voice. Let's build some words.", settings.speechRate)}>▶ Test</button>
      </div>
      {bestVoiceIsRobotic() && (
        <small className="voice-tip">
          This browser only has older voices. For a more natural voice: on Windows, open FocusForge in Microsoft Edge (or Chrome).
          On iPhone or iPad, go to Settings, Accessibility, Spoken Content, Voices, and download an Enhanced or Premium English voice.
          On Android, install or update Speech Services by Google.
        </small>
      )}
    </div>
  )
}
