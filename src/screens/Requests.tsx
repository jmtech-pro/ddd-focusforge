import { useEffect, useState, type FormEvent } from 'react'
import { accountApi, type AccountUser } from '../lib/account'
import {
  GRADE_BANDS, KIND_OPTIONS, STATUSES, STATUS_LABEL, SUBJECTS, kindLabel, requestsApi,
  type AdminRow, type BoardRow, type IdeaRow, type Kind, type Status,
} from '../lib/requests'

// Grown-ups suggest features, subjects, courses and content, and vote on ideas that are on the board.
export function Requests({ onNeedAccount, onForum }: { onNeedAccount: () => void; onForum: () => void }) {
  const [user, setUser] = useState<AccountUser | null | undefined>(undefined)
  const [board, setBoard] = useState<BoardRow[]>([])
  const [mine, setMine] = useState<IdeaRow[]>([])
  const [error, setError] = useState('')
  const [sentCount, setSentCount] = useState(0)

  const load = () => requestsApi.list().then(r => { setBoard(r.board); setMine(r.mine) }).catch(e => setError((e as Error).message))
  useEffect(() => {
    accountApi.me().then(r => setUser(r.user)).catch(e => { setUser(null); setError((e as Error).message) })
    load()
  }, [])

  const vote = async (id: string) => {
    setError('')
    try {
      const r = await requestsApi.vote(id)
      setBoard(b => b.map(x => x.id === id ? { ...x, votes: r.votes, my_vote: r.voted ? 1 : 0 } : x))
    } catch (e) { setError((e as Error).message) }
  }

  const remove = async (id: string) => {
    setError('')
    try { await requestsApi.remove(id); setMine(m => m.filter(x => x.id !== id)) }
    catch (e) { setError((e as Error).message) }
  }

  return (
    <div className="requests">
      <div className="card">
        <h3>💡 Suggest an idea</h3>
        <p className="sub">
          Share your ideas under the <button type="button" className="link-btn inline" onClick={onForum}>Teacher forum</button> or let us know privately.
          Tell us what FocusForge should do next: a new feature, or a subject, class, course or lesson to add, for any grade from K to 12.
        </p>
        {user === undefined && <p>Loading…</p>}
        {user === null && (
          <div className="row">
            <p className="sub" style={{ margin: 0 }}>Sending ideas needs a free grown-up account, so kids never type personal details into the app.</p>
            <button className="btn primary" onClick={onNeedAccount}>Log in or create an account</button>
          </div>
        )}
        {user && <IdeaForm onSent={() => { load(); setSentCount(n => n + 1) }} />}
        {error && <p className="form-error" role="alert">{error}</p>}
      </div>

      {mine.length > 0 && (
        <div className="card">
          <h3>Your ideas</h3>
          <ul className="idea-list">
            {mine.map(r => (
              <li key={r.id} className="idea">
                <IdeaHead r={r} />
                {r.admin_note && <p className="idea-note">FocusForge team: {r.admin_note}</p>}
                {(r.status === 'new' || r.status === 'declined') && (
                  <button className="link" onClick={() => remove(r.id)}>Take back this idea</button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="card">
        <h3>🗺️ Idea board</h3>
        <p className="sub">Ideas we plan to build, are building, or have finished. Tap “Me too” to help us pick what comes first.</p>
        {board.length === 0 ? <p className="sub">Nothing on the board yet. Yours could be first!</p> : (
          <ul className="idea-list">
            {board.map(r => (
              <li key={r.id} className="idea">
                <div className="idea-main">
                  <IdeaHead r={r} />
                  {r.details && <p className="idea-details">{r.details}</p>}
                  {r.admin_note && <p className="idea-note">FocusForge team: {r.admin_note}</p>}
                </div>
                <button
                  className={`btn small vote ${r.my_vote ? 'on' : ''}`}
                  disabled={!user || r.status === 'done'}
                  aria-pressed={!!r.my_vote}
                  title={!user ? 'Log in to vote' : undefined}
                  onClick={() => vote(r.id)}
                >👍 Me too · {r.votes}</button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {user?.isAdmin && <AdminRequests onChange={load} refresh={sentCount} />}
    </div>
  )
}

function IdeaHead({ r }: { r: IdeaRow }) {
  return (
    <div className="idea-head">
      <strong>{r.title}</strong>
      <span className="chips">
        <span className={`chip status-${r.status}`}>{STATUS_LABEL[r.status]}</span>
        <span className="chip">{kindLabel(r.kind)}</span>
        <span className="chip">{r.subject}</span>
        {r.grade_band !== 'Any' && <span className="chip">Grades {r.grade_band}</span>}
      </span>
    </div>
  )
}

function IdeaForm({ onSent }: { onSent: () => void }) {
  const [kind, setKind] = useState<Kind>('subject')
  const [subject, setSubject] = useState<string>('Geography')
  const [gradeBand, setGradeBand] = useState<string>('Any')
  const [title, setTitle] = useState('')
  const [details, setDetails] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [thanks, setThanks] = useState(false)

  const pickKind = (k: Kind) => {
    setKind(k)
    if (k === 'feature') setSubject('App feature')
    else if (subject === 'App feature') setSubject('Geography')
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(''); setThanks(false); setBusy(true)
    try {
      await requestsApi.send({ kind, subject, gradeBand, title, details })
      setTitle(''); setDetails(''); setThanks(true); onSent()
    } catch (err) { setError((err as Error).message) }
    finally { setBusy(false) }
  }

  return (
    <form className="form" onSubmit={submit}>
      <div className="setting-label">What kind of idea?</div>
      <div className="seg">
        {KIND_OPTIONS.map(o => (
          <button type="button" key={o.value} className={kind === o.value ? 'on' : ''} onClick={() => pickKind(o.value)} title={o.help}>{o.label}</button>
        ))}
      </div>
      <div className="row form-pair">
        <label>Subject
          <select value={subject} onChange={e => setSubject(e.target.value)}>
            {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label>Grade level
          <select value={gradeBand} onChange={e => setGradeBand(e.target.value)}>
            {GRADE_BANDS.map(g => <option key={g} value={g}>{g === 'Any' ? 'Any age' : g === 'Adults' ? 'Adults' : `Grades ${g}`}</option>)}
          </select>
        </label>
      </div>
      <label>Short title <small>(for example: “US states and capitals” or “Civics: how laws are made”)</small>
        <input required minLength={3} maxLength={120} value={title} onChange={e => setTitle(e.target.value)} />
      </label>
      <label>Tell us more <small>(optional)</small>
        <textarea rows={4} maxLength={2000} value={details} onChange={e => setDetails(e.target.value)} />
      </label>
      <p className="sub small">Please don't include a child's name, school or other personal details.</p>
      {error && <p className="form-error" role="alert">{error}</p>}
      {thanks && <p className="thanks" role="status">Thank you! Your idea was sent. You'll see its status under “Your ideas”.</p>}
      <button className="btn primary" disabled={busy || title.trim().length < 3}>{busy ? 'Sending…' : 'Send idea'}</button>
    </form>
  )
}

function AdminRequests({ onChange, refresh }: { onChange: () => void; refresh: number }) {
  const [rows, setRows] = useState<AdminRow[] | null>(null)
  const [filter, setFilter] = useState<Status | 'all'>('new')
  const [note, setNote] = useState('')
  const load = () => requestsApi.adminList().then(r => setRows(r.requests)).catch(e => setNote((e as Error).message))
  useEffect(() => { load() }, [refresh])

  const save = async (r: AdminRow, status: Status, adminNote: string) => {
    setNote('')
    try { await requestsApi.adminSet(r.id, status, adminNote); await load(); onChange() }
    catch (e) { setNote((e as Error).message) }
  }
  const del = async (r: AdminRow) => {
    setNote('')
    try { await requestsApi.adminDelete(r.id); await load(); onChange() }
    catch (e) { setNote((e as Error).message) }
  }

  const shown = (rows ?? []).filter(r => filter === 'all' || r.status === filter)
  const count = (s: Status) => (rows ?? []).filter(r => r.status === s).length

  return (
    <div className="card admin">
      <h3>Review ideas (admin)</h3>
      <p className="sub small">Planned, Building and Done ideas show on the board for everyone, without names or emails. The note is public.</p>
      <div className="seg">
        {STATUSES.map(s => <button key={s} className={filter === s ? 'on' : ''} onClick={() => setFilter(s)}>{STATUS_LABEL[s]} ({count(s)})</button>)}
        <button className={filter === 'all' ? 'on' : ''} onClick={() => setFilter('all')}>All ({rows?.length ?? 0})</button>
      </div>
      {note && <p className="form-error">{note}</p>}
      {rows === null ? <p>Loading…</p> : shown.length === 0 ? <p className="sub">No ideas here.</p> : (
        <ul className="idea-list">
          {shown.map(r => <AdminIdea key={r.id} r={r} onSave={save} onDelete={del} />)}
        </ul>
      )}
    </div>
  )
}

function AdminIdea({ r, onSave, onDelete }: { r: AdminRow; onSave: (r: AdminRow, s: Status, n: string) => void; onDelete: (r: AdminRow) => void }) {
  const [status, setStatus] = useState<Status>(r.status)
  const [adminNote, setAdminNote] = useState(r.admin_note)
  const [confirmDel, setConfirmDel] = useState(false)
  const changed = status !== r.status || adminNote !== r.admin_note
  return (
    <li className="idea admin-idea">
      <IdeaHead r={r} />
      {r.details && <p className="idea-details">{r.details}</p>}
      <p className="sub small">From {r.email ?? 'a deleted account'} · {new Date(r.created_at).toLocaleDateString()} · {r.votes} votes</p>
      <div className="row form-pair">
        <label>Status
          <select value={status} onChange={e => setStatus(e.target.value as Status)}>
            {STATUSES.map(s => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </select>
        </label>
        <label>Public note <small>(optional)</small>
          <input value={adminNote} maxLength={500} onChange={e => setAdminNote(e.target.value)} />
        </label>
      </div>
      <div className="row">
        <button className="btn primary small" disabled={!changed} onClick={() => onSave(r, status, adminNote)}>Save</button>
        {!confirmDel
          ? <button className="btn ghost small danger" onClick={() => setConfirmDel(true)}>Delete</button>
          : <button className="btn primary small danger-fill" onClick={() => onDelete(r)}>Yes, delete it</button>}
      </div>
    </li>
  )
}
