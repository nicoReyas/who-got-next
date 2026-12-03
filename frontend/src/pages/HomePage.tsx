import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

type Court = {
  id: string
  name: string
  location: string
  slug: string
}

type User = {
  id: string
  username: string
  displayName: string
  email: string
}

type HomePageProps = {
  user: User
  onLogout: () => Promise<void>
}

type BasketballCourtProps = {
  court?: Court
  x: number
  y: number
  width: number
  height: number
  onOpen: (court: Court) => void
}

function BasketballCourt({
  court,
  x,
  y,
  width,
  height,
  onOpen,
}: BasketballCourtProps) {
  const centerX = x + width / 2
  const centerY = y + height / 2
  const freeThrowRadius = height * 0.12

  function openCourt() {
    if (court) {
      onOpen(court)
    }
  }

  function handleKeyDown(
    event: React.KeyboardEvent<SVGGElement>
  ) {
    if (
      event.key === 'Enter' ||
      event.key === ' '
    ) {
      event.preventDefault()
      openCourt()
    }
  }

  return (
    <g
      className={
        court
          ? 'floorplan-court'
          : 'floorplan-court floorplan-court-missing'
      }
      role={court ? 'button' : undefined}
      tabIndex={court ? 0 : undefined}
      aria-label={
        court
          ? `Open ${court.name}`
          : undefined
      }
      onClick={openCourt}
      onKeyDown={handleKeyDown}
    >
      {/* Court floor */}
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        className="court-floor"
      />

      {/* Outer boundary */}
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        className="court-line"
      />

      {/* Half-court line */}
      <line
        x1={centerX}
        y1={y}
        x2={centerX}
        y2={y + height}
        className="court-marking"
      />

      {/* Center circle */}
      <circle
        cx={centerX}
        cy={centerY}
        r={freeThrowRadius}
        className="court-marking"
      />

      

      {/* LEFT BACKBOARD */}
      <line
        x1={x + 18}
        y1={centerY - 17}
        x2={x + 18}
        y2={centerY + 17}
        className="backboard"
      />

      {/* LEFT HOOP */}
      <circle
        cx={x + 27}
        cy={centerY}
        r="5"
        className="hoop"
      />

      {/* RIGHT BACKBOARD */}
      <line
        x1={x + width - 18}
        y1={centerY - 17}
        x2={x + width - 18}
        y2={centerY + 17}
        className="backboard"
      />

      {/* RIGHT HOOP */}
      <circle
        cx={x + width - 27}
        cy={centerY}
        r="5"
        className="hoop"
      />

      {/* LEFT THREE-POINT AREA */}
      <path
        d={`
          M ${x + 14} ${y + 20}
          L ${x + 34} ${y + 20}
          A 78 78 0 0 1
          ${x + 34} ${y + height - 20}
          L ${x + 14} ${y + height - 20}
        `}
        className="court-marking"
      />

      {/* RIGHT THREE-POINT AREA */}
      <path
        d={`
          M ${x + width - 14} ${y + 20}
          L ${x + width - 34} ${y + 20}
          A 78 78 0 0 0
          ${x + width - 34} ${y + height - 20}
          L ${x + width - 14} ${y + height - 20}
        `}
        className="court-marking"
      />

      {/* Court label */}
      <rect
        x={centerX - 48}
        y={centerY - 24}
        width="96"
        height="48"
        rx="10"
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
        OPEN
      </text>
    </g>
  )
}

function HomePage({user, onLogout,}: HomePageProps) {
  const [pointerPosition, setPointerPosition] = useState({ x: 0, y: 0 })
  const [courts, setCourts] =
    useState<Court[]>([])

  const [loading, setLoading] =
    useState(true)

  const [error, setError] =
    useState('')

  const navigate = useNavigate()

  useEffect(() => {
    void loadCourts()
  }, [])


  {/* Pointer move handler */}
  function handlePointerMove(
  event: React.PointerEvent<SVGSVGElement>
) {
  const svg = event.currentTarget

  const point = svg.createSVGPoint()

  point.x = event.clientX
  point.y = event.clientY

  const matrix = svg.getScreenCTM()

  if (!matrix) {
    return
  }

  const svgPoint = point.matrixTransform(
    matrix.inverse()
  )

  setPointerPosition({
    x: Math.round(svgPoint.x),
    y: Math.round(svgPoint.y),
  })
}

  async function loadCourts() {
    try {
      const response = await fetch(
        '/api/courts',
        {
          credentials: 'include',
        }
      )

      if (!response.ok) {
        setError(
          'Could not load the courts.'
        )

        return
      }

      const data: Court[] =
        await response.json()

      setCourts(data)
    } catch {
      setError(
        'Could not connect to the server.'
      )
    } finally {
      setLoading(false)
    }
  }

  const courtsBySlug = useMemo(() => {
    return Object.fromEntries(
      courts.map((court) => [
        court.slug,
        court,
      ])
    )
  }, [courts])

  function openCourt(court: Court) {
    navigate(`/court/${court.slug}`)
  }

  /*
      LOCKED LAYOUT

      Court 2     Court 4
      Court 1     Court 3
  */

  const court2 =
    courtsBySlug['sdsu-arc-2']

  const court4 =
    courtsBySlug['sdsu-arc-4']

  const court1 =
    courtsBySlug['sdsu-arc-1']

  const court3 =
    courtsBySlug['sdsu-arc-3']

  return (
    <main className="app">

      <section className="arc-map-page">

        <header className="arc-map-header">

          <div>
            <p className="eyebrow">
              WHO GOT NEXT
            </p>

            <h1 className="arc-map-title">
              SDSU ARC
            </h1>

            <p className="arc-map-subtitle">
              Select a court
            </p>
          </div>

          <div className="user-area">

            <span>
              @{user.username}
            </span>

            <button
              className="small-button"
              onClick={() => {
                void onLogout()
              }}
            >
              Log Out
            </button>

          </div>

        </header>

        {loading && (
          <p>Loading courts...</p>
        )}

        {error && (
          <p className="message">
            {error}
          </p>
        )}

        {!loading && !error && (

          <div className="arc-map-container">

            <svg
              className="arc-map-svg"
              viewBox="0 0 800 920"
              onPointerMove={handlePointerMove}
              role="img"
              aria-label="Overhead floor plan of the SDSU Aztec Recreation Center basketball courts"
            >

              <defs>

                {/* Hardwood pattern */}
                <pattern
                  id="woodFloor"
                  width="18"
                  height="18"
                  patternUnits="userSpaceOnUse"
                >
                  <rect
                    width="18"
                    height="18"
                    fill="#d7b779"
                  />

                  <line
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="18"
                    stroke="#bd965a"
                    strokeWidth="1"
                  />

                  <line
                    x1="9"
                    y1="0"
                    x2="9"
                    y2="18"
                    stroke="#e2c78f"
                    strokeWidth="0.8"
                  />
                </pattern>

              </defs>


              {/* ===================================
                  MAIN GYM FLOOR
              =================================== */}

              <path
                d="
                  M 30 20
                  H 770
                  V 530

                  H 580
                  V 705

                  H 725
                  V 790

                  H 580
                  V 885

                  H 390
                  V 690

                  H 115
                  V 650

                  H 115
                  V 590

                  H 215
                  V 530

                  H 30
                  Z
                "
                fill="url(#woodFloor)"
                className="building-outline"
              />


              {/* ===================================
                  TOP CONTEXT AREA
              =================================== */}

              {/* divider under top rooms */}
              
              {/* "Top Context 1" */}
              <line
                x1="30"
                y1="145"
                x2="350"
                y2="145"
                className="building-wall"
              />
              
              {/* "Top Context 2" */}
              <line
                x1="394"
                y1="145"
                x2="500"
                y2="145"
                className="building-wall"
              />

              {/* "Top Context 3" */}
              <line
                x1="544"
                y1="145"
                x2="605"
                y2="145"
                className="building-wall"
              />

              {/* "Top Context 4" */}
              <line
                x1="649"
                y1="145"
                x2="770"
                y2="145"
                className="building-wall"
              />

              {/* Misc / Faculty divider */}
              <line
                x1="395"
                y1="20"
                x2="395"
                y2="145"
                className="building-wall"
              />

              {/* Faculty room partition */}
              <line
                x1="575"
                y1="20"
                x2="575"
                y2="145"
                className="building-wall"
              />


              {/* ===================================
                  FOUR BASKETBALL COURTS

                  Court 2 | Court 4
                  Court 1 | Court 3
              =================================== */}

              <BasketballCourt
                court={court2}
                x={70}
                y={180}
                width={300}
                height={160}
                onOpen={openCourt}
              />

              <BasketballCourt
                court={court4}
                x={430}
                y={180}
                width={300}
                height={160}
                onOpen={openCourt}
              />

              <BasketballCourt
                court={court1}
                x={70}
                y={355}
                width={300}
                height={160}
                onOpen={openCourt}
              />

              <BasketballCourt
                court={court3}
                x={430}
                y={355}
                width={300}
                height={160}
                onOpen={openCourt}
              />


              {/* ===================================
                  RED TARPS
              =================================== */}

              {/* tarp between left/right courts */}
              <line
                x1="400"
                y1="185"
                x2="400"
                y2="510"
                className="tarp-line"
              />

              {/* tarp separating right-side courts */}
              <line
                x1="420"
                y1="347"
                x2="745"
                y2="347"
                className="tarp-line"
              />   

            {/* Pointer position display */}
            {/*
            <g pointerEvents="none">
            <rect
                x="15"
                y="15"
                width="125"
                height="42"
                rx="8"
                fill="rgba(0, 0, 0, 0.8)"
            />

            <text
                x="28"
                y="42"
                fill="white"
                fontSize="18"
                fontWeight="700"
            >
                x: {pointerPosition.x} y: {pointerPosition.y}
            </text>
            </g>
            */}
            </svg>

          </div>
        )}

      </section>

    </main>
  )
}

export default HomePage