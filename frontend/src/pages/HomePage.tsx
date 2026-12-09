import { useEffect, useMemo, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Brand, { AppFooter, BasketballMark } from '../components/Brand'

type Court = { id: string; name: string; location: string; slug: string }
type User = { id: string; username: string; displayName: string; email: string }
type HomePageProps = { user: User; onLogout: () => Promise<void> }
type BasketballCourtProps = {
  court?: Court
  x: number
  y: number
  onOpen: (court: Court) => void
}

function BasketballCourt({ court, x, y, onOpen }: BasketballCourtProps) {
  const width = 300
  const height = 160
  const centerX = x + width / 2
  const centerY = y + height / 2
  function openCourt() {
    if (court) onOpen(court)
  }
  function handleKeyDown(event: KeyboardEvent<SVGGElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openCourt()
    }
  }
  return (
    <g
      className={`floorplan-court${court ? '' : ' floorplan-court-missing'}`}
      role={court ? 'link' : undefined}
      tabIndex={court ? 0 : undefined}
      aria-label={court ? `Open ${court.name}` : undefined}
      onClick={openCourt}
      onKeyDown={handleKeyDown}
    >
      <rect x={x} y={y} width={width} height={height} className="court-floor" />
      <rect x={x} y={y} width={width} height={height} className="court-line" />
      <path
        d={`M${centerX} ${y}v${height}M${x} ${centerY - 32}h52v64h-52M${x + width} ${centerY - 32}h-52v64h52`}
        className="court-marking"
      />
      <circle cx={centerX} cy={centerY} r="22" className="court-marking" />
      <path
        d={`M${x + 52} ${centerY - 24}a24 24 0 0 1 0 48M${x + width - 52} ${centerY - 24}a24 24 0 0 0 0 48M${x + 14} ${y + 14}h20a70 70 0 0 1 0 132h-20M${x + width - 14} ${y + 14}h-20a70 70 0 0 0 0 132h20`}
        className="court-marking"
      />
      <path
        d={`M${x + 18} ${centerY - 14}v28M${x + width - 18} ${centerY - 14}v28`}
        className="backboard"
      />
      <circle cx={x + 26} cy={centerY} r="5" className="hoop" />
      <circle cx={x + width - 26} cy={centerY} r="5" className="hoop" />
      <rect
        x={centerX - 48}
        y={centerY - 24}
        width="96"
        height="48"
        rx="7"
        className="court-label-background"
      />
      <text
        x={centerX}
        y={centerY - 3}
        textAnchor="middle"
        className="court-name-text"
      >
        {court?.name ?? 'Court'}
      </text>
      <text
        x={centerX}
        y={centerY + 14}
        textAnchor="middle"
        className="court-status-text"
      >
        {court ? 'VIEW COURT' : 'UNAVAILABLE'}
      </text>
    </g>
  )
}

function HomePage({ user, onLogout }: HomePageProps) {
  const [courts, setCourts] = useState<Court[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  const [loggingOut, setLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const controller = new AbortController()
    async function loadCourts() {
      setLoading(true)
      setError('')
      try {
        const response = await fetch('/api/courts', {
          credentials: 'include',
          signal: controller.signal,
        })
        if (!response.ok)
          throw new Error('Could not load the courts. Please try again.')
        const data: Court[] = await response.json()
        if (!controller.signal.aborted) setCourts(data)
      } catch {
        if (!controller.signal.aborted)
          setError(
            'We couldn’t load the courts. Check your connection and try again.',
          )
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    void loadCourts()
    return () => controller.abort()
  }, [retry])

  const courtsBySlug = useMemo(
    () => Object.fromEntries(courts.map((court) => [court.slug, court])),
    [courts],
  )
  function openCourt(court: Court) {
    navigate(`/court/${court.slug}`)
  }
  async function handleLogout() {
    setLoggingOut(true)
    setLogoutError('')
    try {
      await onLogout()
    } catch {
      setLogoutError('Could not log out. Please try again.')
      setLoggingOut(false)
    }
  }

  return (
    <div className="app dashboard">
      <header className="site-header">
        <Brand />
        <div className="user-area">
          <div className="user-info">
            <span className="user-avatar" aria-hidden="true">
              {(user.displayName || user.username).slice(0, 1).toUpperCase()}
            </span>
            <div className="user-info-text">
              <span>{user.displayName}</span>
              <small>@{user.username}</small>
            </div>
          </div>
          <button
            className="small-button"
            disabled={loggingOut}
            onClick={() => void handleLogout()}
          >
            {loggingOut ? 'Logging out…' : 'Log out'}
          </button>
        </div>
      </header>
      <main className="arc-map-page" id="main-content">
        <div className="arc-map-header">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-line" /> THE GAME IS HERE
            </p>
            <h1 className="arc-map-title">Find your next run.</h1>
            <p className="arc-map-subtitle">
              Pick a court, find your people, and get in the game.
            </p>
          </div>
          <span className="location-tag">
            <span className="location-pin" aria-hidden="true" /> SDSU Aztec
            Recreation Center
          </span>
        </div>
        {logoutError && (
          <p className="message message-error" role="alert">
            {logoutError}
          </p>
        )}
        {loading && (
          <div className="page-state" role="status">
            <BasketballMark className="loading-ball" />
            <p>Finding your courts…</p>
          </div>
        )}
        {!loading && error && (
          <div className="page-state" role="alert">
            <h2>A quick timeout.</h2>
            <p>{error}</p>
            <button
              className="small-button"
              onClick={() => setRetry((value) => value + 1)}
            >
              Try again
            </button>
          </div>
        )}
        {!loading && !error && courts.length === 0 && (
          <div className="page-state">
            <h2>No courts just yet.</h2>
            <p>Check back soon for courts at the ARC.</p>
            <button
              className="small-button"
              onClick={() => setRetry((value) => value + 1)}
            >
              Refresh courts
            </button>
          </div>
        )}
        {!loading && !error && courts.length > 0 && (
          <div className="discovery-layout">
            <section className="map-panel" aria-labelledby="map-title">
              <div className="panel-heading">
                <h2 id="map-title">The court map</h2>
                <span>SDSU ARC · Floor plan</span>
              </div>
              <div className="arc-map-container">
                <svg
                  className="arc-map-svg"
                  viewBox="0 0 800 920"
                  role="group"
                  aria-label="Interactive floor plan of the SDSU ARC basketball courts"
                >
                  <defs>
                    <pattern
                      id="woodFloor"
                      width="18"
                      height="18"
                      patternUnits="userSpaceOnUse"
                    >
                      <rect width="18" height="18" fill="#b99664" />
                      <path
                        d="M0 0v18M9 0v18"
                        stroke="#caa575"
                        strokeWidth=".7"
                      />
                    </pattern>
                  </defs>
                  <path
                    d="M30 20H770V530H580V705H725V790H580V885H390V690H115V590H215V530H30Z"
                    className="building-outline"
                    style={{ fill: 'url(#woodFloor)' }}
                  />
                  <path
                    d="M30 145h320m44 0h106m44 0h61m44 0h121M395 20v125M575 20v125"
                    className="building-wall"
                  />
                  {/* Preserve the ARC layout: Court 2 / Court 4 above Court 1 / Court 3. */}
                  <BasketballCourt
                    court={courtsBySlug['sdsu-arc-2']}
                    x={70}
                    y={180}
                    onOpen={openCourt}
                  />
                  <BasketballCourt
                    court={courtsBySlug['sdsu-arc-4']}
                    x={430}
                    y={180}
                    onOpen={openCourt}
                  />
                  <BasketballCourt
                    court={courtsBySlug['sdsu-arc-1']}
                    x={70}
                    y={355}
                    onOpen={openCourt}
                  />
                  <BasketballCourt
                    court={courtsBySlug['sdsu-arc-3']}
                    x={430}
                    y={355}
                    onOpen={openCourt}
                  />
                  <path d="M400 185v325M420 347h325" className="tarp-line" />
                  <text x="400" y="570" className="map-room-label">
                    SDSU ARC
                  </text>
                </svg>
              </div>
              <div className="map-caption">
                <span>
                  <span className="legend-swatch" /> Basketball court
                </span>
                <span>Select a court to see teams and the queue.</span>
              </div>
            </section>
            <aside>
              <section
                className="court-directory"
                aria-labelledby="directory-title"
              >
                <div className="panel-heading">
                  <h2 id="directory-title">Choose your court</h2>
                  <span>
                    {courts.length} {courts.length === 1 ? 'court' : 'courts'}
                  </span>
                </div>
                <nav className="court-links" aria-label="Basketball courts">
                  {[...courts]
                    .sort((a, b) =>
                      a.name.localeCompare(b.name, undefined, {
                        numeric: true,
                      }),
                    )
                    .map((court) => (
                      <Link
                        key={court.id}
                        className="court-link"
                        to={`/court/${court.slug}`}
                      >
                        <span className="court-mini" aria-hidden="true" />
                        <span>
                          <span className="court-link-name">{court.name}</span>
                          <span className="court-link-info">
                            Teams &amp; waitlist
                          </span>
                        </span>
                        <span className="court-link-action">View</span>
                      </Link>
                    ))}
                </nav>
                <p className="directory-note">
                  Come with a squad or find one here. Every good run starts with
                  calling next.
                </p>
              </section>
              <section className="how-it-works" aria-labelledby="how-title">
                <h2 id="how-title">New to the run?</h2>
                <p>
                  <strong>Pick your court.</strong> See who’s playing and who’s
                  up next.
                </p>
                <p>
                  <strong>Find your five.</strong> Create a team or request to
                  join a squad.
                </p>
                <p>
                  <strong>Get ready.</strong> Complete teams enter the queue for
                  their next game.
                </p>
              </section>
            </aside>
          </div>
        )}
      </main>
      <AppFooter />
    </div>
  )
}
export default HomePage
