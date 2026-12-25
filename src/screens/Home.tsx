import { useStore } from '../lib/store'
import { BeltBadge } from '../components/BeltBadge'
import type { Screen } from '../App'

export function Home({ go }: { go: (s: Screen) => void }) {
  const { progress, duo, setDuo, settings } = useStore()
  return (
    <div className="home">
      <header className="hero-head">
        <div className="brand">
          <span className="logo">🔥</span>
          <div>
            <h1>FocusForge</h1>
            <small>by DDD · Dynamic Dyslexia Duo</small>
          </div>
        </div>
        <p className="tagline">Your focus is a superpower. Let's aim it.</p>
      </header>

      <div className="belts">
        <BeltBadge xp={progress.xp.reading} label="Reading" />
        <BeltBadge xp={progress.xp.math} label="Math" />
        <BeltBadge xp={progress.xp.explore} label="Explore" />
        <BeltBadge xp={progress.xp.writing} label="Writing" />
      </div>

      <div className="tiles-grid">
        <button className="big-tile hf" onClick={() => go({ name: 'hf-setup' })}>
          <span className="emoji">⚡</span>
          <strong>Hyperfocus quest</strong>
          <small>Pick what you love and go deep</small>
        </button>
        <button className="big-tile read" onClick={() => go({ name: 'reading' })}>
          <span className="emoji">🧩</span>
          <strong>Word Builder</strong>
          <small>Build words from sound tiles</small>
        </button>
        <button className="big-tile math" onClick={() => go({ name: 'math' })}>
          <span className="emoji">🔢</span>
          <strong>Number Dash</strong>
          <small>{settings.gradeBand === '9-12' ? 'Algebra, geometry and more' : settings.gradeBand === '6-8' ? 'Pre-algebra, geometry and more' : 'Quick rounds with pictures'}</small>
        </button>
        <button className="big-tile explore" onClick={() => go({ name: 'explore' })}>
          <span className="emoji">🌎</span>
          <strong>Explore subjects</strong>
          <small>Science, social studies, arts and more</small>
        </button>
        <button className="big-tile writing" onClick={() => go({ name: 'writing' })}>
          <span className="emoji">✍️</span>
          <strong>Writing Studio</strong>
          <small>Write with a mouse, pen or finger</small>
        </button>
        <button className="big-tile games" onClick={() => go({ name: 'games' })}>
          <span className="emoji">🎮</span>
          <strong>Games</strong>
          <small>Rockets, Star Swarm, Maze Muncher, Road Rally</small>
        </button>
        <button className="big-tile famous" onClick={() => go({ name: 'famous' })}>
          <span className="emoji">🌟</span>
          <strong>Dyslexic superstars</strong>
          <small>20 amazing people who think like you</small>
        </button>
        <button className="big-tile future" onClick={() => go({ name: 'grownups', tab: 'forum' })} aria-label="Future idea from teachers, coming soon">
          <span className="emoji">🍎</span>
          <strong>Future ideas from teachers</strong>
          <small>Coming soon · Teachers, share yours!</small>
        </button>
        <button className="big-tile future" onClick={() => go({ name: 'grownups', tab: 'forum' })} aria-label="Future idea from teachers, coming soon">
          <span className="emoji">💡</span>
          <strong>Future ideas from teachers</strong>
          <small>Coming soon · Teachers, share yours!</small>
        </button>
      </div>

      <div className="duo-toggle card">
        <label className="switch">
          <input type="checkbox" checked={duo.on} onChange={e => setDuo({ ...duo, on: e.target.checked, turn: 0, teamScore: 0 })} />
          <span>👥 Duo mode: two players take turns as one team</span>
        </label>
        {duo.on && (
          <div className="duo-names">
            <input aria-label="Player 1 nickname" value={duo.names[0]} maxLength={14} onChange={e => setDuo({ ...duo, names: [e.target.value, duo.names[1]] })} />
            <span>+</span>
            <input aria-label="Player 2 nickname" value={duo.names[1]} maxLength={14} onChange={e => setDuo({ ...duo, names: [duo.names[0], e.target.value] })} />
          </div>
        )}
        {duo.on && <small>Nicknames stay on this device. Use a hero name, not a real name.</small>}
      </div>

      <div className="story-card card">
        <button className="btn ghost small" onClick={() => go({ name: 'grownups', tab: 'story' })}>📖 Read our story</button>
        <p className="grade-tip">You can change grade level under 🔒 Grown-ups.</p>
      </div>

      <footer className="home-foot">
        <span>Level: grades {settings.gradeBand}</span>
        <span className="row foot-buttons">
          <button className="btn ghost" onClick={() => go({ name: 'grownups', tab: 'ideas' })}>💡 Suggest an idea</button>
          <button className="btn ghost" onClick={() => go({ name: 'grownups', tab: 'forum' })}>🍎 Teacher forum</button>
          <button className="btn ghost" onClick={() => go({ name: 'grownups' })}>🔒 Grown-ups</button>
        </span>
      </footer>
    </div>
  )
}
