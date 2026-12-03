import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Route, Routes } from 'react-router-dom'

import HomePage from './pages/HomePage'
import CourtPage from './pages/CourtPage'

import './App.css'

type User = {
  id: string
  username: string
  displayName: string
  email: string
}

type AuthMode = 'login' | 'signup'

function App() {
  const [user, setUser] = useState<User | null>(null)

  const [mode, setMode] = useState<AuthMode>('login')

  const [username, setUsername] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkCurrentUser()
  }, [])

  async function checkCurrentUser() {
    try {
      const response = await fetch('/api/auth/me', {
        credentials: 'include',
      })

      if (response.ok) {
        const data: User = await response.json()
        setUser(data)
      }
    } catch {
      console.log('No active session.')
    } finally {
      setLoading(false)
    }
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setMessage('')

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
        },

        credentials: 'include',

        body: JSON.stringify({
          email,
          password,
        }),
      })

      if (!response.ok) {
        setMessage('Invalid email or password.')
        return
      }

      const data: User = await response.json()

      setUser(data)
      setPassword('')
    } catch {
      setMessage('Could not connect to the server.')
    }
  }

  async function handleSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setMessage('')

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
        },

        credentials: 'include',

        body: JSON.stringify({
          username,
          displayName,
          email,
          password,
        }),
      })

      if (!response.ok) {
        setMessage(
          'Could not create account. The email or username may already be taken.'
        )

        return
      }

      setMode('login')

      setUsername('')
      setDisplayName('')
      setPassword('')

      setMessage('Account created! Log in below.')
    } catch {
      setMessage('Could not connect to the server.')
    }
  }

  async function handleLogout() {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      })
    } finally {
      setUser(null)

      setEmail('')
      setPassword('')
      setMessage('')
    }
  }

  if (loading) {
    return (
      <main className="app">
        <p>Loading...</p>
      </main>
    )
  }

  if (user) {
    return (
      <Routes>

        <Route
          path="/"
          element={
            <HomePage
              user={user}
              onLogout={handleLogout}
            />
          }
        />

        <Route
          path="/court/:slug"
          element={<CourtPage />}
        />

      </Routes>
    )
}

  return (
    <main className="app">

      <section className="card">

        <div className="basketball">
          🏀
        </div>

        <h1>Who Got Next</h1>

        <p className="subtitle">
          Get on the court. No arguments.
        </p>

        <div className="tabs">

          <button
            type="button"
            className={
              mode === 'login'
                ? 'tab active'
                : 'tab'
            }
            onClick={() => {
              setMode('login')
              setMessage('')
            }}
          >
            Log In
          </button>

          <button
            type="button"
            className={
              mode === 'signup'
                ? 'tab active'
                : 'tab'
            }
            onClick={() => {
              setMode('signup')
              setMessage('')
            }}
          >
            Sign Up
          </button>

        </div>

        {mode === 'login' ? (

          <form onSubmit={handleLogin}>

            <label>
              Email

              <input
                type="email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                placeholder="you@example.com"
                required
              />
            </label>

            <label>
              Password

              <input
                type="password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                placeholder="Enter your password"
                required
              />
            </label>

            <button
              className="primary-button"
              type="submit"
            >
              Log In
            </button>

          </form>

        ) : (

          <form onSubmit={handleSignup}>

            <label>
              Display Name

              <input
                value={displayName}
                onChange={(event) =>
                  setDisplayName(event.target.value)
                }
                placeholder="Nicolaus"
                required
              />
            </label>

            <label>
              Username

              <input
                value={username}
                onChange={(event) =>
                  setUsername(event.target.value)
                }
                placeholder="nico"
                minLength={3}
                maxLength={30}
                required
              />
            </label>

            <label>
              Email

              <input
                type="email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                placeholder="you@example.com"
                required
              />
            </label>

            <label>
              Password

              <input
                type="password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                placeholder="At least 8 characters"
                minLength={8}
                required
              />
            </label>

            <button
              className="primary-button"
              type="submit"
            >
              Create Account
            </button>

          </form>

        )}

        {message && (
          <p className="message">
            {message}
          </p>
        )}

      </section>

    </main>
  )
}

export default App