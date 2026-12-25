import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { accountApi, type AccountUser } from '../lib/account'
import {
  AREAS, GRADE_BANDS, KINDS, PILLARS, SUBJECTS, areaInfo, authorLabel, forumApi, kindLabel,
  type AdminForum, type Area, type ForumPost, type ForumReply, type Kind,
} from '../lib/forum'

const when = (t: number) => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })

// Teacher forum: teachers (and other grown-ups) share what works in class, what doesn't, and what FocusForge should do.
export function Forum({ onNeedAccount }: { onNeedAccount: () => void }) {
  const [user, setUser] = useState<AccountUser | null | undefined>(undefined)
  const [openId, setOpenId] = useState<string | null>(null)
  useEffect(() => { accountApi.me().then(r => setUser(r.user)).catch(() => setUser(null)) }, [])
  if (openId) return <PostView id={openId} user={user ?? null} onBack={() => setOpenId(null)} onNeedAccount={onNeedAccount} />
  return <ForumHome user={user} onOpen={setOpenId} onNeedAccount={onNeedAccount} />
}

function ForumHome({ user, onOpen, onNeedAccount }: { user: AccountUser | null | undefined; onOpen: (id: string) => void; onNeedAccount: () => void }) {
  const [area, setArea] = useState<string>('')
  const [sort, setSort] = useState<'new' | 'helpful'>('new')
  const [posts, setPosts] = useState<ForumPost[] | null>(null)
  const [error, setError] = useState('')
  const [writing, setWriting] = useState(false)
  const [showChart, setShowChart] = useState(true)

  const load = useCallback(() => {
    setError('')
    forumApi.list(area, sort).then(r => setPosts(r.posts)).catch(e => { setPosts([]); setError((e as Error).message) })
  }, [area, sort])
  useEffect(() => { load() }, [load])

  return (
    <div className="forum">
      <div className="card">
        <h3>🍎 Teacher forum</h3>
        <p>
          Teachers know what actually helps in the classroom. Tell us what works, what doesn't, and what you wish your tools did,
          especially the ones you're required to use. Your ideas shape what FocusForge builds next.
        </p>
        <p className="sub">
          FocusForge follows the science of reading: explicit, step-by-step teaching of the five pillars below. Math has a partner skill for each.
          Posts show your role (teacher, parent or grown-up) and a nickname you pick, never your real name or email.
        </p>
        <button className="link-btn" onClick={() => setShowChart(v => !v)}>{showChart ? 'Hide the pillars chart' : 'Show the pillars chart'}</button>
      </div>

      {showChart && <PillarsChart onPick={a => setArea(a)} />}

      <div className="card">
        <div className="row between">
          <h3 style={{ margin: 0 }}>Posts</h3>
          {user ? (
            <button className="btn primary" onClick={() => setWriting(w => !w)}>{writing ? 'Close' : '✏️ New post'}</button>
          ) : user === null ? (
            <button className="btn primary" onClick={onNeedAccount}>Log in to post</button>
          ) : null}
        </div>
        {user && <NicknameBox />}
        {writing && user && <PostForm defaultArea={(area || 'tools') as Area} onDone={st => { setWriting(false); load(); if (st === 'pending') setError('Thanks! Your post will show after a quick review.') }} />}

        <div className="forum-filters">
          <button className={`chip${area === '' ? ' on' : ''}`} onClick={() => setArea('')}>All</button>
          {AREAS.map(a => (
            <button key={a.value} className={`chip${area === a.value ? ' on' : ''}`} onClick={() => setArea(a.value)}>{a.emoji} {a.label}</button>
          ))}
        </div>
        <div className="seg small-seg" role="radiogroup" aria-label="Sort">
          <button role="radio" aria-checked={sort === 'new'} className={sort === 'new' ? 'on' : ''} onClick={() => setSort('new')}>Newest</button>
          <button role="radio" aria-checked={sort === 'helpful'} className={sort === 'helpful' ? 'on' : ''} onClick={() => setSort('helpful')}>Most helpful</button>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        {posts === null ? <p>Loading…</p> : posts.length === 0 ? (
          <p className="sub">No posts here yet. Be the first to share what works in your classroom!</p>
        ) : (
          <ul className="forum-list">
            {posts.map(p => (
              <li key={p.id}>
                <button className="forum-item" onClick={() => onOpen(p.id)}>
                  <span className="forum-meta">{areaInfo(p.area).emoji} {areaInfo(p.area).label} · {kindLabel(p.kind)}{p.status === 'pending' ? ' · ⏳ waiting for review' : ''}</span>
                  <strong>{p.title}</strong>
                  <span className="forum-snippet">{p.body.length > 160 ? `${p.body.slice(0, 160)}…` : p.body}</span>
                  <span className="forum-meta">{authorLabel(p)} · {p.grade_band === 'Any' ? 'Any grade' : `Grades ${p.grade_band}`} · {when(p.created_at)} · 👍 {p.votes} · 💬 {p.replies ?? 0}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {user?.isAdmin && <ForumAdmin onChanged={load} />}
    </div>
  )
}

function PillarsChart({ onPick }: { onPick: (a: Area) => void }) {
  return (
    <div className="card pillars">
      <h3>The pillars: reading and math side by side</h3>
      <div className="pillars-table" role="table" aria-label="Reading pillars and math equivalents">
        <div className="pillars-row head" role="row">
          <span role="columnheader">Reading area (K-12)</span>
          <span role="columnheader">Math equivalent (K-12)</span>
          <span role="columnheader">What it looks like in practice</span>
          <span role="columnheader">What FocusForge does now</span>
        </div>
        {PILLARS.map(p => (
          <div key={p.n} className={`pillars-row${p.added ? ' added' : ''}`} role="row">
            <span role="cell"><strong>{p.n}. {p.reading}</strong><small>{p.readingNote}</small></span>
            <span role="cell"><strong>{p.math}</strong></span>
            <span role="cell">{p.practice}</span>
            <span role="cell">{p.focusforge} <button className="link-btn" onClick={() => onPick(p.area)}>See posts →</button></span>
          </div>
        ))}
      </div>
      <p className="sub small">
        Rows 1 to 5 are the five pillars from the National Reading Panel. Rows 6 and 7 are added because spelling and writing (encoding) strengthen
        decoding, and focus skills matter so much for learners with ADHD. Oral language and background knowledge, which feed comprehension, live in Explore subjects.
      </p>
    </div>
  )
}

function PostForm({ defaultArea, onDone }: { defaultArea: Area; onDone: (status: string) => void }) {
  const [area, setArea] = useState<Area>(defaultArea)
  const [kind, setKind] = useState<Kind>('idea')
  const [subject, setSubject] = useState('reading')
  const [gradeBand, setGradeBand] = useState('Any')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [nick, setNick] = useState('')
  const [savedNick, setSavedNick] = useState<string | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  useEffect(() => { forumApi.me().then(r => { setSavedNick(r.nickname); setNick(r.nickname ?? ''); setIsAdmin(r.isAdmin) }).catch(() => undefined) }, [])
  const placeholder = kind === 'tool'
    ? 'Which tool do you use now? What works, what does not, and how does it fit (or not fit) the science of reading?'
    : kind === 'tip' ? 'What do you do in class that really helps? Who is it for?'
    : kind === 'question' ? 'What would you like to ask other teachers?'
    : 'What should FocusForge do? How would it help your students?'

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(''); setBusy(true)
    try {
      if (!isAdmin && nick.trim() !== (savedNick ?? '')) { const n = await forumApi.setNickname(nick.trim()); setSavedNick(n.nickname) }
      const r = await forumApi.create({ area, kind, subject, gradeBand, title, body })
      onDone(r.status)
    }
    catch (err) { setError((err as Error).message) }
    finally { setBusy(false) }
  }
  return (
    <form className="form forum-form" onSubmit={submit}>
      <label>What kind of post?
        <select value={kind} onChange={e => setKind(e.target.value as Kind)}>{KINDS.map(k => <option key={k.value} value={k.value}>{k.label}</option>)}</select>
      </label>
      <div className="row wrap" style={{ marginTop: 0 }}>
        <label>Area
          <select value={area} onChange={e => setArea(e.target.value as Area)}>{AREAS.map(a => <option key={a.value} value={a.value}>{a.emoji} {a.label}{a.math && a.math !== a.label ? ` / ${a.math}` : ''}</option>)}</select>
        </label>
        <label>Subject
          <select value={subject} onChange={e => setSubject(e.target.value)}>{SUBJECTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
        </label>
        <label>Grades
          <select value={gradeBand} onChange={e => setGradeBand(e.target.value)}>{GRADE_BANDS.map(g => <option key={g} value={g}>{g}</option>)}</select>
        </label>
      </div>
      {isAdmin
        ? <p className="sub small">Posting as <strong>🛡️ FocusForge admin</strong>.</p>
        : (
          <label>Your nickname <small>(shows on your posts; not your real name)</small>
            <span className="row" style={{ marginTop: 0, flexWrap: 'nowrap' }}>
              <input required minLength={3} maxLength={20} value={nick} placeholder="Like Phonics Fan 7" onChange={e => setNick(e.target.value)} />
              <button type="button" className="btn ghost small" onClick={() => setNick(randomNick())}>🎲</button>
            </span>
          </label>
        )}
      <label>Title<input required maxLength={140} value={title} onChange={e => setTitle(e.target.value)} /></label>
      <label>Your post<textarea required rows={6} maxLength={4000} placeholder={placeholder} value={body} onChange={e => setBody(e.target.value)} /></label>
      <p className="sub small">Please don't include student names or anything that identifies a child.</p>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="btn primary" disabled={busy}>{busy ? 'Posting…' : 'Post'}</button>
    </form>
  )
}

function PostView({ id, user, onBack, onNeedAccount }: { id: string; user: AccountUser | null; onBack: () => void; onNeedAccount: () => void }) {
  const [post, setPost] = useState<ForumPost | null>(null)
  const [replies, setReplies] = useState<ForumReply[]>([])
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    forumApi.get(id).then(r => { setPost(r.post); setReplies(r.replies) }).catch(e => setError((e as Error).message))
  }, [id])
  useEffect(() => { load() }, [load])

  const act = async (fn: () => Promise<unknown>, msg?: string) => {
    setError(''); setNote('')
    try { await fn(); if (msg) setNote(msg); load() } catch (e) { setError((e as Error).message) }
  }

  if (!post) return <div className="card"><button className="btn ghost small" onClick={onBack}>← All posts</button>{error ? <p className="form-error">{error}</p> : <p>Loading…</p>}</div>
  const info = areaInfo(post.area)
  return (
    <div className="forum">
      <div className="card">
        <button className="btn ghost small" onClick={onBack}>← All posts</button>
        <p className="forum-meta">{info.emoji} {info.label}{info.math && info.math !== info.label ? ` / ${info.math}` : ''} · {kindLabel(post.kind)} · {SUBJECTS.find(s => s.value === post.subject)?.label}</p>
        <h3>{post.title}</h3>
        <p className="forum-body">{post.body}</p>
        <p className="forum-meta">{authorLabel(post)} · {post.grade_band === 'Any' ? 'Any grade' : `Grades ${post.grade_band}`} · {when(post.created_at)}{post.status === 'pending' ? ' · ⏳ waiting for review' : ''}</p>
        <div className="row wrap">
          {user && <button className={`btn${post.my_vote ? ' primary' : ' ghost'}`} onClick={() => act(() => forumApi.helpful(post.id))}>👍 Helpful · {post.votes}</button>}
          {user && !post.mine && <button className="link-btn" onClick={() => act(() => forumApi.report(post.id), 'Thanks. We will take a look.')}>Report</button>}
          {!!post.mine && <button className="link-btn" onClick={() => act(async () => { await forumApi.remove(post.id); onBack() })}>Delete my post</button>}
        </div>
        {note && <p className="ok-note" role="status">{note}</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
      </div>

      <div className="card">
        <h3>💬 Replies ({replies.length})</h3>
        {replies.length === 0 && <p className="sub">No replies yet.</p>}
        <ul className="forum-replies">
          {replies.map(r => (
            <li key={r.id}>
              <p className="forum-body">{r.body}</p>
              <p className="forum-meta">
                {authorLabel(r)} · {when(r.created_at)}{r.status === 'pending' ? ' · ⏳ waiting for review' : ''}
                {user && !r.mine && <> · <button className="link-btn" onClick={() => act(() => forumApi.report(post.id, r.id), 'Thanks. We will take a look.')}>Report</button></>}
                {!!r.mine && <> · <button className="link-btn" onClick={() => act(() => forumApi.remove(post.id, r.id))}>Delete</button></>}
              </p>
            </li>
          ))}
        </ul>
        {post.status === 'live' && user && <NicknameBox />}
        {post.status === 'live' && (user ? (
          <form className="form" onSubmit={async e => {
            e.preventDefault(); setBusy(true)
            await act(async () => { const r = await forumApi.reply(post.id, text); setText(''); if (r.status === 'pending') setNote('Thanks! Your reply will show after a quick review.') })
            setBusy(false)
          }}>
            <label>Add a reply<textarea rows={4} maxLength={3000} required value={text} onChange={e => setText(e.target.value)} /></label>
            <button className="btn primary" disabled={busy}>{busy ? 'Sending…' : 'Reply'}</button>
          </form>
        ) : <button className="btn primary" onClick={onNeedAccount}>Log in to reply</button>)}
      </div>
    </div>
  )
}

function ForumAdmin({ onChanged }: { onChanged: () => void }) {
  const [data, setData] = useState<AdminForum | null>(null)
  const [error, setError] = useState('')
  const load = useCallback(() => { forumApi.adminList().then(setData).catch(e => setError((e as Error).message)) }, [])
  useEffect(() => { load() }, [load])
  const act = async (fn: () => Promise<unknown>) => { try { await fn(); load(); onChanged() } catch (e) { setError((e as Error).message) } }
  return (
    <div className="card admin-box">
      <h3>🛡️ Forum review (admin only)</h3>
      <p className="sub">Posts and replies that are waiting, hidden, or reported. Only you see emails here.</p>
      {error && <p className="form-error">{error}</p>}
      {data && data.posts.length + data.replies.length === 0 && <p className="sub">Nothing needs a look right now. 🎉</p>}
      <ul className="forum-replies">
        {data?.posts.map(p => (
          <li key={p.id}>
            <strong>Post: {p.title}</strong> <small>({p.status}{p.reports ? `, ${p.reports} reports` : ''}) · {p.email ?? 'deleted account'}</small>
            <p className="forum-body">{p.body}</p>
            <div className="row wrap">
              <button className="btn small" onClick={() => act(() => forumApi.adminSet('post', p.id, 'live'))}>Publish</button>
              <button className="btn ghost small" onClick={() => act(() => forumApi.adminSet('post', p.id, 'hidden'))}>Hide</button>
              <button className="btn ghost small danger" onClick={() => act(() => forumApi.adminDelete('post', p.id))}>Delete</button>
            </div>
          </li>
        ))}
        {data?.replies.map(r => (
          <li key={r.id}>
            <strong>Reply on “{r.post_title}”</strong> <small>({r.status}{r.reports ? `, ${r.reports} reports` : ''}) · {r.email ?? 'deleted account'}</small>
            <p className="forum-body">{r.body}</p>
            <div className="row wrap">
              <button className="btn small" onClick={() => act(() => forumApi.adminSet('reply', r.id, 'live'))}>Publish</button>
              <button className="btn ghost small" onClick={() => act(() => forumApi.adminSet('reply', r.id, 'hidden'))}>Hide</button>
              <button className="btn ghost small danger" onClick={() => act(() => forumApi.adminDelete('reply', r.id))}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

const NICK_IDEAS = ['Phonics Fan', 'Reading Rocket', 'Math Coach', 'Sound Sleuth', 'Fluency Fox', 'Word Wizard', 'Number Ninja', 'Story Starter']
const randomNick = () => `${NICK_IDEAS[Math.floor(Math.random() * NICK_IDEAS.length)]} ${Math.floor(Math.random() * 90) + 10}`

function NicknameBox() {
  const [nick, setNick] = useState<string | null | undefined>(undefined)
  const [admin, setAdmin] = useState(false)
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => { forumApi.me().then(r => { setNick(r.nickname); setAdmin(r.isAdmin) }).catch(() => setNick(null)) }, [])
  if (nick === undefined) return null
  if (admin) return <p className="sub small nick-line">Your posts and replies show as <strong>🛡️ FocusForge admin</strong>.</p>
  const suggest = () => setValue(randomNick())
  const save = async (e: FormEvent) => {
    e.preventDefault(); setError(''); setBusy(true)
    try { const r = await forumApi.setNickname(value); setNick(r.nickname); setEditing(false) }
    catch (err) { setError((err as Error).message) }
    finally { setBusy(false) }
  }
  if (!editing) {
    return (
      <p className={`small nick-line${nick ? ' sub' : ' nick-missing'}`}>
        {nick ? <>Your forum nickname: <strong>{nick}</strong>. </> : <>Pick a forum nickname so others can tell who's who (not your real name). </>}
        <button className="link-btn inline" onClick={() => { setValue(nick ?? ''); setEditing(true) }}>{nick ? 'Change' : 'Pick a nickname'}</button>
      </p>
    )
  }
  return (
    <form className="form nick-form" onSubmit={save}>
      <label>Forum nickname <small>(3 to 20 characters, not your real name)</small>
        <input value={value} maxLength={20} onChange={e => setValue(e.target.value)} placeholder="Like Phonics Fan 7" />
      </label>
      <div className="row wrap" style={{ marginTop: 0 }}>
        <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        <button type="button" className="btn ghost" onClick={suggest}>🎲 Suggest one</button>
        <button type="button" className="btn ghost" onClick={() => setEditing(false)}>Cancel</button>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
    </form>
  )
}
