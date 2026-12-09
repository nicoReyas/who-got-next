import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Route, Routes, useNavigate } from 'react-router-dom'
import Brand, { AppFooter, BasketballMark } from './components/Brand'
import HomePage from './pages/HomePage'
import CourtPage from './pages/CourtPage'
import './App.css'

type User = { id: string; username: string; displayName: string; email: string }
type AuthMode = 'login' | 'signup'

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [mode, setMode] = useState<AuthMode>('login')
  const [username, setUsername] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [messageKind, setMessageKind] = useState<'error' | 'success'>('error')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const controller = new AbortController()
    async function checkCurrentUser() {
      try {
        const response = await fetch('/api/auth/me', {
          credentials: 'include',
          signal: controller.signal,
        })
        if (response.ok) setUser(await response.json())
      } catch {
        // Keep sign-in available when there is no active session.
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    void checkCurrentUser()
    return () => controller.abort()
  }, [])

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    setMessage('')
    setMessageKind('error')
    setSubmitting(true)
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(
          mode === 'login'
            ? { email: email.trim(), password }
            : {
                username: username.trim(),
                displayName: displayName.trim(),
                email: email.trim(),
                password,
              },
        ),
      })
      if (!response.ok) {
        setMessage(
          response.status >= 500
            ? 'The server is unavailable right now. Please try again shortly.'
            : mode === 'login'
              ? 'That email and password don’t match. Please try again.'
              : 'Could not create your account. Your email or username may already be taken.',
        )
        return
      }
      if (mode === 'login') {
        setUser(await response.json())
        setPassword('')
      } else {
        setMode('login')
        setUsername('')
        setDisplayName('')
        setPassword('')
        setShowPassword(false)
        setMessageKind('success')
        setMessage('You’re on the roster. Log in to find your next game.')
      }
    } catch {
      setMessage('Could not connect to the server. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleLogout() {
    const response = await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
    })
    if (!response.ok) throw new Error('Could not log out. Please try again.')
    setUser(null)
    setEmail('')
    setPassword('')
    setMessage('')
    navigate('/')
  }

  if (loading) {
    return (
      <main className="app loading-page" role="status">
        <BasketballMark className="loading-ball" />
        <p>Getting the court ready…</p>
      </main>
    )
  }
  if (user) {
    return (
      <Routes>
        <Route
          path="/"
          element={<HomePage user={user} onLogout={handleLogout} />}
        />
        <Route path="/court/:slug" element={<CourtPage />} />
        <Route
          path="*"
          element={<HomePage user={user} onLogout={handleLogout} />}
        />
      </Routes>
    )
  }
  return (
    <div className="auth-page">
      <header className="site-header auth-header">
        <Brand />
        <span className="header-location">
          <span className="location-pin" aria-hidden="true" />
          SDSU, San Diego
        </span>
      </header>
      <main className="auth-layout" id="main-content">
        <section className="auth-story" aria-labelledby="hero-title">
          <p className="eyebrow">
            <span className="eyebrow-line" /> YOUR COURT. YOUR COMMUNITY.
          </p>
          <h1 id="hero-title">
            Less waiting.
            <br />
            More <span>hooping.</span>
          </h1>
          <p className="hero-description">
            Find your court. Build your squad. Call next.
            <br className="desktop-break" /> Pickup basketball at the ARC,
            without the guesswork.
          </p>
          <div className="hero-court" aria-hidden="true">
            <div className="court-art-label">
              <span>THE NEXT GAME STARTS HERE</span>
              <BasketballMark />
            </div>
            <svg viewBox="0 0 560 270" fill="none">
              <defs>
                <pattern
                  id="auth-floor"
                  width="40"
                  height="270"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M0 0V270"
                    stroke="currentColor"
                    strokeOpacity=".07"
                  />
                </pattern>
              </defs>
              <rect
                x="1"
                y="1"
                width="558"
                height="268"
                rx="4"
                fill="url(#auth-floor)"
              />
              <g stroke="currentColor" strokeWidth="1.5">
                <rect x="20" y="18" width="520" height="234" rx="2" />
                <path d="M280 18v234M20 91h83v88H20M540 91h-83v88h83M37 115v40M523 115v40" />
                <circle cx="280" cy="135" r="36" />
                <circle cx="46" cy="135" r="8" />
                <circle cx="514" cy="135" r="8" />
                <path d="M103 100a35 35 0 0 1 0 70M457 100a35 35 0 0 0 0 70M20 35h23a105 105 0 0 1 0 200H20M540 35h-23a105 105 0 0 0 0 200h23" />
                <path
                  d="M103 100a35 35 0 0 0 0 70M457 100a35 35 0 0 1 0 70"
                  strokeDasharray="4 5"
                  strokeOpacity=".4"
                />
              </g>
              <circle cx="280" cy="135" r="15" fill="currentColor" />
              <path
                d="M265 135h30M280 120v30M269 125q18 5 22 20M291 125q-18 5-22 20"
                stroke="#211c17"
                strokeWidth="1.4"
              />
            </svg>
            <div className="court-art-caption">
              <span>AZTEC RECREATION CENTER</span>
              <span>PICKUP, SIMPLIFIED.</span>
            </div>
          </div>
          <div className="auth-benefits">
            <span>
              <i aria-hidden="true">✓</i> Find a court
            </span>
            <span>
              <i aria-hidden="true">✓</i> Make your team
            </span>
            <span>
              <i aria-hidden="true">✓</i> Get in the game
            </span>
          </div>
        </section>
        <section className="auth-card" aria-labelledby="auth-title">
          <div className="auth-card-heading">
            <span className="mini-label">YOU GOT NEXT</span>
            <h2 id="auth-title">
              {mode === 'login' ? 'Welcome back.' : 'Join the pickup.'}
            </h2>
            <p>
              {mode === 'login'
                ? 'Your next game is waiting for you.'
                : 'Good games start with good people.'}
            </p>
          </div>
          <div className="tabs" aria-label="Account access">
            {(['login', 'signup'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                className={`tab ${mode === tab ? 'active' : ''}`}
                aria-pressed={mode === tab}
                disabled={submitting}
                onClick={() => {
                  setMode(tab)
                  setMessage('')
                  setShowPassword(false)
                }}
              >
                {tab === 'login' ? 'Log in' : 'Sign up'}
              </button>
            ))}
          </div>
          <form onSubmit={handleAuth} aria-busy={submitting}>
            <fieldset disabled={submitting}>
              {mode === 'signup' && (
                <div className="name-fields">
                  <label htmlFor="display-name">
                    Display name
                    <input
                      id="display-name"
                      name="displayName"
                      autoComplete="nickname"
                      value={displayName}
                      onChange={(event) => setDisplayName(event.target.value)}
                      placeholder="Your name"
                      maxLength={50}
                      required
                    />
                  </label>
                  <label htmlFor="username">
                    Username
                    <input
                      id="username"
                      name="username"
                      autoComplete="username"
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                      placeholder="hooper23"
                      minLength={3}
                      maxLength={30}
                      required
                    />
                  </label>
                </div>
              )}
              <label htmlFor="email">
                Email address
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </label>
              <label htmlFor="password">Password</label>
              <div className="password-field">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={
                    mode === 'login' ? 'current-password' : 'new-password'
                  }
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={
                    mode === 'login'
                      ? 'Enter your password'
                      : 'At least 8 characters'
                  }
                  minLength={mode === 'signup' ? 8 : undefined}
                  maxLength={mode === 'signup' ? 72 : undefined}
                  aria-describedby={
                    mode === 'signup' ? 'password-help' : undefined
                  }
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {mode === 'signup' && (
                <p className="form-help" id="password-help">
                  Use 8–72 characters to keep your account secure.
                </p>
              )}
              {message && (
                <p
                  className={`message message-${messageKind}`}
                  role={messageKind === 'error' ? 'alert' : 'status'}
                >
                  {message}
                </p>
              )}
              <button
                className="primary-button"
                type="submit"
                disabled={submitting}
              >
                {submitting
                  ? mode === 'login'
                    ? 'Logging in…'
                    : 'Creating your account…'
                  : mode === 'login'
                    ? 'Let’s play'
                    : 'Create account'}
              </button>
            </fieldset>
          </form>
          <p className="auth-switch">
            {mode === 'login' ? 'New to the court?' : 'Already on the roster?'}{' '}
            <button
              type="button"
              disabled={submitting}
              onClick={() => {
                setMode(mode === 'login' ? 'signup' : 'login')
                setMessage('')
                setShowPassword(false)
              }}
            >
              {mode === 'login' ? 'Create an account' : 'Log in'}
            </button>
          </p>
          <div className="auth-card-note">
            <span aria-hidden="true">◇</span> A little less organizing. A lot
            more basketball.
          </div>
        </section>
      </main>
      <AppFooter />
    </div>
  )
}
export default App
