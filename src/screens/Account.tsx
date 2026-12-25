import { useEffect, useState, type FormEvent } from 'react'
import { accountApi, type AccountUser } from '../lib/account'
import { renderUpdateEmail } from '../lib/emailTemplate'

export function Account() {
  const [user, setUser] = useState<AccountUser | null | undefined>(undefined)
  const [mode, setMode] = useState<'login' | 'signup'>('signup')
  const [error, setError] = useState('')
  const [google, setGoogle] = useState(false)

  useEffect(() => {
    accountApi.me().then(r => { setUser(r.user); setGoogle(!!r.google) }).catch(e => { setUser(null); setError(String(e.message ?? e)) })
  }, [])

  if (user === undefined) return <div className="card"><p>Loading…</p></div>
  if (user) return <AccountHome user={user} setUser={setUser} />

  return (
    <div className="card account">
      <div className="seg">
        <button className={mode === 'signup' ? 'on' : ''} onClick={() => { setMode('signup'); setError('') }}>Create account</button>
        <button className={mode === 'login' ? 'on' : ''} onClick={() => { setMode('login'); setError('') }}>Log in</button>
      </div>
      {mode === 'signup' ? <SignupForm onDone={setUser} error={error} setError={setError} google={google} /> : <LoginForm onDone={setUser} error={error} setError={setError} google={google} />}
      <p className="sub small">Accounts are for parents, guardians and teachers. Kids play without an account, and their progress stays on this device.</p>
    </div>
  )
}

type FormProps = { onDone: (u: AccountUser) => void; error: string; setError: (s: string) => void; google: boolean }

function GoogleButton({ href, disabled, note }: { href: string; disabled?: boolean; note?: string }) {
  return (
    <div className="google-wrap">
      <div className="or"><span>or</span></div>
      {disabled
        ? <button type="button" className="btn google" disabled>Continue with Google</button>
        : <a className="btn google" href={href}><span className="g-logo" aria-hidden="true">G</span> Continue with Google</a>}
      {note && <p className="sub small">{note}</p>}
    </div>
  )
}

function SignupForm({ onDone, error, setError, google }: FormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [role, setRole] = useState('parent')
  const [isAdult, setIsAdult] = useState(false)
  const [emailUpdates, setEmailUpdates] = useState(false)
  const [busy, setBusy] = useState(false)
  const [show, setShow] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (password !== confirm) { setError("The passwords don't match."); return }
    if (!isAdult) { setError('Please confirm you are 18 or older.'); return }
    setBusy(true)
    try { onDone((await accountApi.signup({ email, password, role, isAdult, emailUpdates })).user) }
    catch (err) { setError((err as Error).message) }
    finally { setBusy(false) }
  }

  return (
    <form onSubmit={submit} className="form">
      <label>Email<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
      <label>Password <small>(at least 10 characters)</small>
        <input type={show ? 'text' : 'password'} autoComplete="new-password" required minLength={10} value={password} onChange={e => setPassword(e.target.value)} />
      </label>
      <label>Confirm password<input type={show ? 'text' : 'password'} autoComplete="new-password" required value={confirm} onChange={e => setConfirm(e.target.value)} /></label>
      <label className="check"><input type="checkbox" checked={show} onChange={e => setShow(e.target.checked)} /> Show passwords</label>
      <label>I am a
        <select value={role} onChange={e => setRole(e.target.value)}>
          <option value="parent">Parent or guardian</option>
          <option value="teacher">Teacher or tutor</option>
          <option value="other">Other grown-up</option>
        </select>
      </label>
      <label className="check"><input type="checkbox" checked={isAdult} onChange={e => setIsAdult(e.target.checked)} /> I am 18 or older</label>
      <label className="check"><input type="checkbox" checked={emailUpdates} onChange={e => setEmailUpdates(e.target.checked)} /> Email me when FocusForge gets new features (you can stop any time)</label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="btn primary" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
      {google && (
        <GoogleButton
          disabled={!isAdult}
          href={`/api/auth/google?adult=1&role=${encodeURIComponent(role)}&updates=${emailUpdates ? 1 : 0}`}
          note={isAdult ? 'No password needed. We only get your email address from Google.' : 'Tick "I am 18 or older" above to use Google.'}
        />
      )}
    </form>
  )
}

function LoginForm({ onDone, error, setError, google }: FormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [forgot, setForgot] = useState(false)
  if (forgot) return <ForgotForm email={email} onBack={() => { setForgot(false); setError('') }} />
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try { onDone((await accountApi.login(email, password)).user) }
    catch (err) { setError((err as Error).message) }
    finally { setBusy(false) }
  }
  return (
    <form onSubmit={submit} className="form">
      <label>Email<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
      <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="btn primary" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      <button type="button" className="link-btn" onClick={() => { setError(''); setForgot(true) }}>Forgot password?</button>
      {google && <GoogleButton href="/api/auth/google" />}
    </form>
  )
}

function ForgotForm({ email: start, onBack }: { email: string; onBack: () => void }) {
  const [email, setEmail] = useState(start)
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try { await accountApi.forgotPassword(email); setSent(true) }
    catch (err) { setError((err as Error).message) }
    finally { setBusy(false) }
  }
  if (sent) {
    return (
      <div className="form">
        <p className="ok-note" role="status">If there's a FocusForge account for <strong>{email}</strong>, we just emailed it a link to choose a new password. The link works for one hour. Check spam if you don't see it.</p>
        <button type="button" className="btn ghost" onClick={onBack}>Back to log in</button>
      </div>
    )
  }
  return (
    <form onSubmit={submit} className="form">
      <p>Enter your account email and we'll send you a link to choose a new password.</p>
      <label>Email<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="btn primary" disabled={busy}>{busy ? 'Sending…' : 'Email me a reset link'}</button>
      <button type="button" className="link-btn" onClick={onBack}>Back to log in</button>
    </form>
  )
}

function AccountHome({ user, setUser }: { user: AccountUser; setUser: (u: AccountUser | null) => void }) {
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const run = async (fn: () => Promise<void>) => { setError(''); try { await fn() } catch (e) { setError((e as Error).message) } }

  return (
    <div className="card account">
      <p>Logged in as <strong>{user.email}</strong></p>
      <label className="check">
        <input type="checkbox" checked={user.emailUpdates} onChange={e => run(async () => setUser((await accountApi.setEmailUpdates(e.target.checked)).user))} />
        Email me when FocusForge gets new features
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="row wrap">
        <button className="btn ghost" onClick={() => run(async () => { await accountApi.logout(); setUser(null) })}>Log out</button>
        {!confirmDelete
          ? <button className="btn ghost danger" onClick={() => setConfirmDelete(true)}>Delete account</button>
          : <button className="btn primary danger-fill" onClick={() => run(async () => { await accountApi.deleteAccount(); setUser(null) })}>Yes, delete my account for good</button>}
      </div>
      {user.isAdmin && <AdminUpdates />}
    </div>
  )
}

function AdminUpdates() {
  const [status, setStatus] = useState<Awaited<ReturnType<typeof accountApi.adminStatus>> | null>(null)
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirmSend, setConfirmSend] = useState(false)
  const [preview, setPreview] = useState(false)
  const load = () => accountApi.adminStatus().then(setStatus).catch(e => setNote(e.message))
  useEffect(() => { load() }, [])

  const send = async (testOnly: boolean) => {
    setBusy(true); setNote('')
    try {
      const r = await accountApi.sendUpdate(subject, body, testOnly)
      setNote(testOnly ? 'Test sent to your own email.' : `Sent to ${r.sent} subscribers.`)
      if (!testOnly) { setSubject(''); setBody(''); load() }
    } catch (e) { setNote((e as Error).message) }
    finally { setBusy(false); setConfirmSend(false) }
  }

  return (
    <div className="admin">
      <h3>Send an update email (admin)</h3>
      {status && <p className="sub">{status.accounts} accounts · {status.subscribers} want update emails · {status.emailReady ? `sending via ${status.mode}` : 'sending is not set up yet (needs a domain and email service)'}</p>}
      <label>Subject<input value={subject} maxLength={150} onChange={e => setSubject(e.target.value)} /></label>
      <label>Message<textarea rows={6} value={body} onChange={e => setBody(e.target.value)} /></label>
      <div className="row wrap">
        <button className="btn ghost" disabled={!subject || !body} onClick={() => setPreview(p => !p)}>{preview ? 'Hide preview' : '👀 Preview'}</button>
        <button className="btn ghost" disabled={busy || !subject || !body || !status?.emailReady} onClick={() => send(true)}>Send me a test</button>
        {!confirmSend
          ? <button className="btn primary" disabled={busy || !subject || !body || !status?.emailReady} onClick={() => setConfirmSend(true)}>Send to subscribers</button>
          : <button className="btn primary" disabled={busy} onClick={() => send(false)}>Confirm: send to {status?.subscribers} people</button>}
      </div>
      {preview && subject && body && (
        <iframe
          className="email-preview"
          title="Email preview"
          sandbox=""
          srcDoc={renderUpdateEmail({ subject, body, siteUrl: window.location.origin, unsubscribeUrl: `${window.location.origin}/api/unsubscribe?t=preview` }).html}
        />
      )}
      {note && <p className="sub">{note}</p>}
      {status && status.past.length > 0 && (
        <table className="data">
          <thead><tr><th>Sent</th><th>Subject</th><th>To</th></tr></thead>
          <tbody>{status.past.map((p, i) => <tr key={i}><td>{new Date(p.created_at).toLocaleDateString()}</td><td>{p.subject}</td><td>{p.recipients}</td></tr>)}</tbody>
        </table>
      )}
    </div>
  )
}
