import {
  useEffect,
  useState,
} from 'react'

import {
  useNavigate,
  useParams,
} from 'react-router-dom'
import Brand, { AppFooter, BasketballMark } from '../components/Brand'


// ========================================
// TYPES
// ========================================

type Court = {
  id: string
  name: string
  location: string
  slug: string
}


type Team = {
  id: string
  name: string
  status: string

  courtId: string
  courtName: string

  captainId: string
  captainUsername: string

  memberCount: number

  hasPassword: boolean
}


type CurrentUser = {
  id: string
  username: string
  displayName: string
  email: string
}


type TeamJoinRequest = {
  id: string

  teamId: string
  teamName: string

  userId: string
  username: string
  displayName: string

  status: string

  requestedAt: string
}


type TeamMember = {
  userId: string
  username: string
  displayName: string
  captain: boolean
  joinedAt: string
}


type TeamDetails = {
  id: string
  name: string
  status: string

  courtId: string
  courtName: string

  captainId: string
  captainUsername: string

  memberCount: number
  hasPassword: boolean

  members: TeamMember[]
}


// Information returned by:
//
// GET /api/games/court/{courtSlug}/current
type CurrentGame = {
  gameId: string
  status: string

  team1Id: string
  team1Name: string

  team2Id: string
  team2Name: string

  confirmationsReceived: number
  confirmationsRequired: number
}


// Information returned after a captain
// confirms Game Over.
type GameEndStatusResponse = {
  gameId: string
  status: string
  confirmationsReceived: number
  confirmationsRequired: number
}


function CourtPage() {

  const { slug } = useParams()

  const navigate = useNavigate()


  // ========================================
  // COURT / TEAM STATE
  // ========================================

  const [court, setCourt] =
    useState<Court | null>(null)

  const [teams, setTeams] =
    useState<Team[]>([])


  const [loading, setLoading] =
    useState(true)

  const [error, setError] =
    useState('')


  // ========================================
  // CREATE TEAM STATE
  // ========================================

  const [showCreateTeam, setShowCreateTeam] =
    useState(false)


  const [teamName, setTeamName] =
    useState('')

  const [teamPassword, setTeamPassword] =
    useState('')


  const [creatingTeam, setCreatingTeam] =
    useState(false)

  const [createMessage, setCreateMessage] =
    useState('')


  // ========================================
  // JOIN TEAM STATE
  // ========================================

  const [
    selectedJoinTeamId,
    setSelectedJoinTeamId,
  ] = useState<string | null>(null)


  const [joinPassword, setJoinPassword] =
    useState('')

  const [joinMessage, setJoinMessage] =
    useState('')


  const [
    requestingTeamId,
    setRequestingTeamId,
  ] = useState<string | null>(null)


  // ========================================
  // CAPTAIN STATE
  // ========================================

  const [currentUser, setCurrentUser] =
    useState<CurrentUser | null>(null)


  const [joinRequests, setJoinRequests] =
    useState<
      Record<string, TeamJoinRequest[]>
    >({})


  const [
    handlingRequestId,
    setHandlingRequestId,
  ] = useState<string | null>(null)


  const [
    captainMessage,
    setCaptainMessage,
  ] = useState('')


  // ========================================
  // TEAM ROSTER STATE
  // ========================================

  const [
    selectedTeamDetails,
    setSelectedTeamDetails,
  ] = useState<TeamDetails | null>(null)


  const [
    loadingTeamDetailsId,
    setLoadingTeamDetailsId,
  ] = useState<string | null>(null)


  const [
    teamDetailsMessage,
    setTeamDetailsMessage,
  ] = useState('')


  // ========================================
  // CURRENT GAME STATE
  // ========================================

  const [
    currentGame,
    setCurrentGame,
  ] = useState<CurrentGame | null>(null)


  const [
    confirmingGameOver,
    setConfirmingGameOver,
  ] = useState(false)


  const [
    hasConfirmedGameOver,
    setHasConfirmedGameOver,
  ] = useState(false)


  const [
    gameMessage,
    setGameMessage,
  ] = useState('')


  // ========================================
  // PAGE LOAD
  // ========================================

  useEffect(() => {

    if (!slug) {
      return
    }

    void loadCourt()

  }, [slug])


  // If an entirely different game starts,
  // reset the local confirmation flag.
  useEffect(() => {

    setHasConfirmedGameOver(false)
    setGameMessage('')

  }, [currentGame?.gameId])


  // ========================================
  // LOAD CAPTAIN JOIN REQUESTS
  // ========================================

  async function loadCaptainRequests(
    teamsToCheck: Team[],
    user: CurrentUser
  ) {

    if (!slug) {
      return
    }


    const captainTeams =
      teamsToCheck.filter(
        (team) =>
          team.captainId === user.id
      )


    const requestEntries =
      await Promise.all(

        captainTeams.map(
          async (team) => {

            const response =
              await fetch(
                `/api/courts/${slug}/teams/${team.id}/join-requests`,
                {
                  credentials: 'include',
                }
              )


            if (!response.ok) {

              return [
                team.id,
                [],
              ] as [
                string,
                TeamJoinRequest[],
              ]
            }


            const requests:
              TeamJoinRequest[] =
                await response.json()


            return [
              team.id,
              requests,
            ] as [
              string,
              TeamJoinRequest[],
            ]
          }
        )
      )


    setJoinRequests(
      Object.fromEntries(
        requestEntries
      )
    )
  }


  // ========================================
  // LOAD CURRENT GAME
  // ========================================

  async function loadCurrentGame() {

    if (!slug) {
      return
    }


    try {

      const response =
        await fetch(
          `/api/games/court/${slug}/current`,
          {
            credentials: 'include',
          }
        )


      /*
        It is completely normal for a court
        to have no current game.

        Our backend currently returns a
        non-200 response in that situation,
        so we simply clear currentGame.
      */
      if (!response.ok) {

        setCurrentGame(null)

        return
      }


      const data: CurrentGame =
        await response.json()


      setCurrentGame(data)


    } catch {

      setCurrentGame(null)

    }
  }


  // ========================================
  // LOAD COURT PAGE
  // ========================================

  async function loadCourt() {

    if (!slug) {
      return
    }


    setLoading(true)
    setError('')


    try {

      // -----------------------------
      // Load court
      // -----------------------------

      const courtResponse =
        await fetch(
          `/api/courts/${slug}`,
          {
            credentials: 'include',
          }
        )


      if (!courtResponse.ok) {

        setError(
          'Could not load this court.'
        )

        return
      }


      const courtData: Court =
        await courtResponse.json()


      setCourt(courtData)


      // -----------------------------
      // Load teams
      // -----------------------------

      const teamsResponse =
        await fetch(
          `/api/courts/${slug}/teams`,
          {
            credentials: 'include',
          }
        )


      if (!teamsResponse.ok) {

        setError(
          'Could not load teams.'
        )

        return
      }


      const teamsData: Team[] =
        await teamsResponse.json()


      setTeams(teamsData)


      // -----------------------------
      // Load logged-in user
      // -----------------------------

      const meResponse =
        await fetch(
          '/api/auth/me',
          {
            credentials: 'include',
          }
        )


      if (meResponse.ok) {

        const meData: CurrentUser =
          await meResponse.json()


        setCurrentUser(meData)


        await loadCaptainRequests(
          teamsData,
          meData
        )
      }


      // -----------------------------
      // Load current basketball game
      // -----------------------------

      await loadCurrentGame()


    } catch {

      setError(
        'Could not connect to the server.'
      )

    } finally {

      setLoading(false)

    }
  }


  // ========================================
  // REFRESH TEAMS
  // ========================================

  async function refreshTeams() {

    if (!slug) {
      return
    }


    try {

      const response =
        await fetch(
          `/api/courts/${slug}/teams`,
          {
            credentials: 'include',
          }
        )


      if (!response.ok) {
        return
      }


      const data: Team[] =
        await response.json()


      setTeams(data)


      if (currentUser) {

        await loadCaptainRequests(
          data,
          currentUser
        )
      }


      await loadCurrentGame()


    } catch {

      // More detailed refresh
      // error handling can come later.

    }
  }


  // ========================================
  // LOAD TEAM ROSTER
  // ========================================

  async function loadTeamDetails(
    team: Team
  ) {

    if (!slug) {
      return
    }


    // Clicking the same team again
    // closes the roster.
    if (
      selectedTeamDetails?.id ===
      team.id
    ) {

      setSelectedTeamDetails(null)
      setTeamDetailsMessage('')

      return
    }


    setTeamDetailsMessage('')


    setLoadingTeamDetailsId(
      team.id
    )


    try {

      const response =
        await fetch(
          `/api/courts/${slug}/teams/${team.id}`,
          {
            credentials: 'include',
          }
        )


      if (!response.ok) {

        const message =
          await response.text()


        setTeamDetailsMessage(
          message ||
          'Could not load team roster.'
        )

        return
      }


      const data: TeamDetails =
        await response.json()


      setSelectedTeamDetails(data)


    } catch {

      setTeamDetailsMessage(
        'Could not connect to the server.'
      )

    } finally {

      setLoadingTeamDetailsId(null)

    }
  }


  // ========================================
  // REFRESH OPEN ROSTER
  // ========================================

  async function refreshOpenRoster(
    team: Team
  ) {

    if (!slug) {
      return
    }


    if (
      selectedTeamDetails?.id !==
      team.id
    ) {
      return
    }


    try {

      const response =
        await fetch(
          `/api/courts/${slug}/teams/${team.id}`,
          {
            credentials: 'include',
          }
        )


      if (!response.ok) {
        return
      }


      const data: TeamDetails =
        await response.json()


      setSelectedTeamDetails(data)


    } catch {

      // Keep existing roster visible
      // if refresh fails.

    }
  }


  // ========================================
  // CREATE TEAM
  // ========================================

  async function handleCreateTeam(
    event: React.SyntheticEvent<HTMLFormElement>
  ) {

    event.preventDefault()


    if (!slug) {
      return
    }


    setCreateMessage('')
    setCreatingTeam(true)


    try {

      const response =
        await fetch(
          `/api/courts/${slug}/teams`,
          {
            method: 'POST',

            headers: {
              'Content-Type':
                'application/json',
            },

            credentials: 'include',

            body: JSON.stringify({
              name: teamName,
              password: teamPassword,
            }),
          }
        )


      if (!response.ok) {

        const message =
          await response.text()


        setCreateMessage(
          message ||
          'Could not create team.'
        )

        return
      }


      const createdTeam: Team =
        await response.json()


      setCreateMessage(
        `${createdTeam.name} created!`
      )


      setTeamName('')
      setTeamPassword('')

      setShowCreateTeam(false)


      await refreshTeams()


    } catch {

      setCreateMessage(
        'Could not connect to the server.'
      )

    } finally {

      setCreatingTeam(false)

    }
  }


  // ========================================
  // SEND JOIN REQUEST
  // ========================================

  async function handleJoinRequest(
    team: Team
  ) {

    if (!slug) {
      return
    }


    setJoinMessage('')
    setRequestingTeamId(team.id)


    try {

      const response =
        await fetch(
          `/api/courts/${slug}/teams/${team.id}/join-requests`,
          {
            method: 'POST',

            headers: {
              'Content-Type':
                'application/json',
            },

            credentials: 'include',

            body: JSON.stringify({
              password: joinPassword,
            }),
          }
        )


      if (!response.ok) {

        const message =
          await response.text()


        setJoinMessage(
          message ||
          'Could not send join request.'
        )

        return
      }


      setJoinMessage(
        `Request sent to ${team.name}.`
      )


      setSelectedJoinTeamId(null)
      setJoinPassword('')


    } catch {

      setJoinMessage(
        'Could not connect to the server.'
      )

    } finally {

      setRequestingTeamId(null)

    }
  }


  // ========================================
  // CAPTAIN ACCEPT / DECLINE
  // ========================================

  async function handleJoinRequestAction(
    team: Team,
    requestId: string,
    action: 'accept' | 'decline'
  ) {

    if (!slug) {
      return
    }


    setCaptainMessage('')
    setHandlingRequestId(requestId)


    try {

      const response =
        await fetch(
          `/api/courts/${slug}/teams/${team.id}/join-requests/${requestId}/${action}`,
          {
            method: 'POST',
            credentials: 'include',
          }
        )


      if (!response.ok) {

        const message =
          await response.text()


        setCaptainMessage(
          message ||
          `Could not ${action} request.`
        )

        return
      }


      if (action === 'accept') {

        setCaptainMessage(
          'Player accepted!'
        )

      } else {

        setCaptainMessage(
          'Request declined.'
        )
      }


      await refreshTeams()

      await refreshOpenRoster(
        team
      )


    } catch {

      setCaptainMessage(
        'Could not connect to the server.'
      )

    } finally {

      setHandlingRequestId(null)

    }
  }


  // ========================================
  // CONFIRM GAME OVER
  // ========================================

  async function handleConfirmGameOver() {

    if (!currentGame) {
      return
    }


    setGameMessage('')
    setConfirmingGameOver(true)


    try {

      const response =
        await fetch(
          `/api/games/${currentGame.gameId}/confirm-over`,
          {
            method: 'POST',
            credentials: 'include',
          }
        )


      if (!response.ok) {

        const message =
          await response.text()


        setGameMessage(
          message ||
          'Could not confirm Game Over.'
        )

        return
      }


      const result:
        GameEndStatusResponse =
          await response.json()


      setHasConfirmedGameOver(true)


      if (
        result.status === 'VOTING'
      ) {

        setGameMessage(
          'Both captains confirmed. Winner voting is ready.'
        )

      } else {

        setGameMessage(
          'Game Over confirmed. Waiting for the other captain.'
        )
      }


      await loadCurrentGame()


    } catch {

      setGameMessage(
        'Could not connect to the server.'
      )

    } finally {

      setConfirmingGameOver(false)

    }
  }


  // ========================================
  // OPEN / CLOSE JOIN FORM
  // ========================================

  function openJoinForm(
    team: Team
  ) {

    setJoinMessage('')
    setJoinPassword('')


    if (
      selectedJoinTeamId === team.id
    ) {

      setSelectedJoinTeamId(null)

      return
    }


    setSelectedJoinTeamId(
      team.id
    )
  }


  // ========================================
  // SCROLL TO INCOMPLETE TEAMS
  // ========================================

  function scrollToIncompleteTeams() {

    const section =
      document.getElementById(
        'incomplete-teams'
      )


    section?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'start',
    })
  }


  // ========================================
  // TEAM NAME BUTTON
  // ========================================

  function renderTeamName(
    team: Team
  ) {

    return (

      <button
        className="team-name-button"
        aria-expanded={selectedTeamDetails?.id === team.id}
        aria-label={`View ${team.name} roster`}

        onClick={() =>
          void loadTeamDetails(team)
        }
      >

        {team.name}

      </button>
    )
  }


  // ========================================
  // TEAM ROSTER PANEL
  // ========================================

  function renderTeamRoster(
    team: Team
  ) {

    if (
      selectedTeamDetails?.id !==
      team.id
    ) {
      return null
    }


    const spotsRemaining =
      Math.max(
        0,
        5 -
        selectedTeamDetails.memberCount
      )


    return (

      <div className="team-roster-panel">

        <div className="team-roster-heading">

          <div>

            <p className="section-label">
              TEAM ROSTER
            </p>

            <h3>
              {selectedTeamDetails.name}
            </h3>

          </div>


          <span className="player-count">
            {
              selectedTeamDetails
                .memberCount
            }/5
          </span>

        </div>


        <div className="roster-list">

          {
            selectedTeamDetails.members.map(
              (member, index) => (

                <div
                  key={member.userId}
                  className="roster-member-row"
                >

                  <span className="roster-number">
                    {index + 1}
                  </span>


                  <div className="roster-member-info">

                    <strong>
                      {member.displayName}
                    </strong>

                    <span>
                      @{member.username}
                    </span>

                  </div>


                  {member.captain && (

                    <span className="captain-badge">
                      Captain
                    </span>

                  )}

                </div>

              )
            )
          }

        </div>


        {
          spotsRemaining > 0 &&
          selectedTeamDetails.status ===
          'FORMING' && (

            <p className="roster-spots-message">

              Looking for{' '}

              {spotsRemaining}

              {
                spotsRemaining === 1
                  ? ' more player.'
                  : ' more players.'
              }

            </p>

          )
        }

      </div>
    )
  }


  // ========================================
  // SPLIT TEAMS BY STATUS
  // ========================================

  const currentlyPlaying =
    teams.filter(
      (team) =>
        team.status === 'PLAYING'
    )


  const waitingForOpponent =
    teams.filter(
      (team) =>
        team.status ===
        'WAITING_FOR_OPPONENT'
    )


  const queuedTeams =
    teams.filter(
      (team) =>
        team.status === 'QUEUED'
    )


  const incompleteTeams =
    teams.filter(
      (team) =>
        team.status === 'FORMING'
    )


  // ========================================
  // IS LOGGED-IN USER A CURRENT CAPTAIN?
  // ========================================

  const currentGameCaptainTeam =
    currentGame && currentUser
      ? teams.find(
          (team) =>

            (
              team.id ===
              currentGame.team1Id

              ||

              team.id ===
              currentGame.team2Id
            )

            &&

            team.captainId ===
            currentUser.id
        )
      : undefined


  const canConfirmGameOver =
    Boolean(
      currentGameCaptainTeam
      &&
      currentGame
      &&
      (
        currentGame.status ===
        'ACTIVE'

        ||

        currentGame.status ===
        'END_CONFIRMATION'
      )
    )


  // ========================================
  // LOADING SCREEN
  // ========================================

  if (loading) {

    return (

      <main className="app loading-page" role="status">
        <BasketballMark className="loading-ball" />
        <p>Getting the court ready…</p>
      </main>
    )
  }


  // ========================================
  // ERROR SCREEN
  // ========================================

  if (error || !court) {

    return (

      <main className="app">

        <section className="court-page">

          <button
            className="back-button"

            onClick={() =>
              navigate('/')
            }
          >
            ← Back
          </button>


          <p className="message message-error" role="alert">

            {
              error ||
              'Court not found.'
            }

          </p>

        </section>

      </main>
    )
  }


  // ========================================
  // MAIN PAGE
  // ========================================

  return (

    <div className="app dashboard">
      <header className="site-header">
        <Brand />
        <span className="header-location"><span className="location-pin" aria-hidden="true" />SDSU ARC</span>
      </header>
      <main className="court-page" id="main-content">


        <button
          className="back-button"

          onClick={() =>
            navigate('/')
          }
        >
          ← Back to ARC
        </button>


        <div className="court-page-heading">

          <p className="eyebrow">
            SDSU ARC
          </p>

          <h1 className="court-page-title">
            {court.name}
          </h1>
          <p className="arc-map-subtitle">{court.location}</p>
          <div className="court-overview">
            <span><strong>{currentlyPlaying.length}</strong> teams playing</span>
            <span><strong>{queuedTeams.length}</strong> in the queue</span>
            <span><strong>{incompleteTeams.length}</strong> looking for players</span>
          </div>

        </div>


        {/* ==================================
            CURRENT GAME
        ================================== */}

        <section className="court-section">

          <p className="section-label">
            CURRENTLY PLAYING
          </p>


          {currentlyPlaying.length >= 2 ? (

            <>

              <div className="current-game">

                {renderTeamName(
                  currentlyPlaying[0]
                )}


                <span className="versus">
                  VS
                </span>


                {renderTeamName(
                  currentlyPlaying[1]
                )}

              </div>


              {/* ==================================
                  GAME OVER CONFIRMATION
              ================================== */}

              {currentGame && (

                <div className="game-over-panel">

                  <div className="game-over-heading">

                    <div>

                      <p className="section-label">
                        GAME OVER
                      </p>

                      <strong>
                        Captain Confirmations
                      </strong>

                    </div>


                    <span className="game-confirmation-count">

                      {
                        currentGame
                          .confirmationsReceived
                      }

                      {' / '}

                      {
                        currentGame
                          .confirmationsRequired
                      }

                    </span>

                  </div>


                  {
                    currentGame.status ===
                    'VOTING'
                      ? (

                        <p className="game-over-help">
                          Both captains confirmed.
                          Winner voting is ready.
                        </p>

                      )
                      : (

                        <p className="game-over-help">

                          Both team captains must
                          confirm that the game
                          has ended before winner
                          voting begins.

                        </p>

                      )
                  }


                  {
                    canConfirmGameOver && (

                      <button
                        className="game-over-button"

                        onClick={() =>
                          void handleConfirmGameOver()
                        }

                        disabled={
                          confirmingGameOver
                          ||
                          hasConfirmedGameOver
                        }
                      >

                        {
                          confirmingGameOver

                            ? 'Confirming...'

                            : hasConfirmedGameOver

                              ? 'Game Over Confirmed'

                              : 'Confirm Game Over'
                        }

                      </button>

                    )
                  }


                  {
                    !canConfirmGameOver
                    &&
                    currentGame.status !==
                    'VOTING' && (

                      <p className="game-over-spectator-message">
                        Only the two team captains
                        can confirm Game Over.
                      </p>

                    )
                  }


                  {gameMessage && (

                    <p className="team-message">
                      {gameMessage}
                    </p>

                  )}

                </div>

              )}


              {currentlyPlaying.map(
                (team) => (

                  <div key={team.id}>
                    {renderTeamRoster(team)}
                  </div>

                )
              )}

            </>

          ) : (

            <p className="empty-state">
              No game currently active.
            </p>

          )}

        </section>


        {/* ==================================
            WAITING FOR OPPONENT
        ================================== */}

        {waitingForOpponent.length > 0 && (

          <section className="court-section">

            <p className="section-label">
              CURRENTLY WAITING
            </p>


            <div className="team-list">

              {waitingForOpponent.map(
                (team) => (

                  <div
                    key={team.id}
                    className="team-display-card"
                  >

                    <div className="team-row">

                      <div className="team-row-main">

                        {renderTeamName(team)}

                        <p>
                          Waiting for an opponent
                        </p>

                      </div>


                      <span className="player-count">
                        {team.memberCount}/5
                      </span>

                    </div>


                    {renderTeamRoster(team)}

                  </div>

                )
              )}

            </div>

          </section>

        )}


        {/* ==================================
            PLAY ON THIS COURT
        ================================== */}

        <section className="court-section">

          <p className="section-label">
            PLAY ON THIS COURT
          </p>


          <div className="court-actions">

            <button
              className="primary-action-button"
              aria-expanded={showCreateTeam}
              aria-controls="create-team-form"

              onClick={() => {

                setShowCreateTeam(
                  !showCreateTeam
                )

                setCreateMessage('')

              }}
            >
              Create Team
            </button>


            <button
              className="secondary-action-button"
              onClick={scrollToIncompleteTeams}
            >
              Join Team
            </button>

          </div>


          {showCreateTeam && (

            <form
              className="create-team-form"
              id="create-team-form"
              onSubmit={handleCreateTeam}
            >

              <h2>
                Create Team
              </h2>


              <label>

                Team Name

                <input
                  type="text"

                  value={teamName}

                  onChange={(event) =>
                    setTeamName(
                      event.target.value
                    )
                  }

                  minLength={2}
                  maxLength={50}

                  placeholder="Aztec Elite"

                  required
                />

              </label>


              <label>

                Password

                <span className="optional-label">
                  Optional
                </span>


                <input
                  type="password"

                  value={teamPassword}

                  onChange={(event) =>
                    setTeamPassword(
                      event.target.value
                    )
                  }

                  maxLength={72}

                  placeholder="Leave blank for no password"
                />

              </label>


              <p className="form-help">
                A password is recommended if
                you only want specific players
                requesting to join your team.
              </p>


              <button
                type="submit"

                className="primary-button"

                disabled={creatingTeam}
              >

                {
                  creatingTeam
                    ? 'Creating...'
                    : 'Create Team'
                }

              </button>

            </form>

          )}


          {createMessage && (

            <p className="team-message">
              {createMessage}
            </p>

          )}

        </section>


        {/* ==================================
            TEAMS ON WAITLIST
        ================================== */}

        <section className="court-section">

          <div className="section-heading">

            <div>

              <p className="section-label">
                TEAMS ON WAITLIST
              </p>


              <h2>
                Ready Teams
              </h2>

            </div>


            <span className="queue-count">
              {queuedTeams.length}
            </span>

          </div>


          {queuedTeams.length === 0 ? (

            <p className="empty-state">
              No complete teams waiting.
            </p>

          ) : (

            <div className="team-list">

              {queuedTeams.map(
                (team, index) => (

                  <div
                    key={team.id}
                    className="team-display-card"
                  >

                    <div className="team-row">

                      <span className="queue-position">
                        {index + 1}
                      </span>


                      <div className="team-row-main">

                        {renderTeamName(team)}


                        <p>
                          Captain: @{team.captainUsername}
                        </p>

                      </div>


                      <span className="player-count">
                        {team.memberCount}/5
                      </span>

                    </div>


                    {renderTeamRoster(team)}

                  </div>

                )
              )}

            </div>

          )}

        </section>


        {/* ==================================
            INCOMPLETE TEAMS
        ================================== */}

        <section
          className="court-section"
          id="incomplete-teams"
        >

          <div className="section-heading">

            <div>

              <p className="section-label">
                INCOMPLETE TEAMS
              </p>


              <h2>
                Looking for Players
              </h2>

            </div>


            <span className="queue-count">
              {incompleteTeams.length}
            </span>

          </div>


          {incompleteTeams.length === 0 ? (

            <p className="empty-state">
              No teams are currently
              looking for players.
            </p>

          ) : (

            <div className="team-list">

              {incompleteTeams.map(
                (team) => (

                  <div
                    key={team.id}
                    className="join-team-card"
                  >

                    <div className="team-row">


                      <div className="team-row-main">


                        <div className="team-name-line">

                          {renderTeamName(team)}


                          {team.hasPassword && (

                            <span
                              className="locked-team"
                              title="Password protected"
                            >
                              🔒
                            </span>

                          )}

                        </div>


                        <p>
                          Captain: @{team.captainUsername}
                        </p>

                      </div>


                      <span className="player-count">
                        {team.memberCount}/5
                      </span>


                      {currentUser?.id !==
                        team.captainId && (

                        <button
                          className="request-join-button"

                          onClick={() =>
                            openJoinForm(team)
                          }
                        >
                          Request to Join
                        </button>

                      )}

                    </div>


                    {
                      loadingTeamDetailsId ===
                      team.id && (

                        <p className="team-message">
                          Loading roster...
                        </p>

                      )
                    }


                    {renderTeamRoster(team)}


                    {
                      selectedJoinTeamId ===
                      team.id &&

                      currentUser?.id !==
                      team.captainId && (

                        <div className="join-request-panel">


                          {team.hasPassword && (

                            <label>

                              Team Password

                              <input
                                type="password"

                                value={joinPassword}

                                onChange={(event) =>
                                  setJoinPassword(
                                    event.target.value
                                  )
                                }

                                maxLength={72}

                                placeholder="Enter team password"
                              />

                            </label>

                          )}


                          {!team.hasPassword && (

                            <p className="form-help">
                              This team has no password.
                              Your request will be sent
                              directly to the captain.
                            </p>

                          )}


                          <button
                            className="primary-button"

                            onClick={() =>
                              void handleJoinRequest(
                                team
                              )
                            }

                            disabled={
                              requestingTeamId ===
                              team.id
                            }
                          >

                            {
                              requestingTeamId ===
                              team.id

                                ? 'Sending...'

                                : 'Send Request'
                            }

                          </button>

                        </div>

                      )
                    }


                    {
                      currentUser?.id ===
                      team.captainId && (

                        <div className="captain-request-panel">


                          <div className="captain-request-heading">

                            <strong>
                              Join Requests
                            </strong>


                            <span>

                              {
                                joinRequests[
                                  team.id
                                ]?.length ?? 0
                              }

                            </span>

                          </div>


                          {
                            (
                              joinRequests[
                                team.id
                              ] ?? []
                            ).length === 0

                              ? (

                                <p className="empty-state">
                                  No pending requests.
                                </p>

                              )

                              : (

                                <div className="captain-request-list">


                                  {
                                    (
                                      joinRequests[
                                        team.id
                                      ] ?? []
                                    ).map(
                                      (request) => (

                                        <div
                                          key={request.id}
                                          className="captain-request-row"
                                        >


                                          <div className="request-player">

                                            <strong>
                                              {request.displayName}
                                            </strong>


                                            <span>
                                              @{request.username}
                                            </span>

                                          </div>


                                          <div className="request-actions">


                                            <button
                                              className="accept-request-button"

                                              disabled={
                                                handlingRequestId ===
                                                request.id
                                              }

                                              onClick={() =>
                                                void handleJoinRequestAction(
                                                  team,
                                                  request.id,
                                                  'accept'
                                                )
                                              }
                                            >
                                              Accept
                                            </button>


                                            <button
                                              className="decline-request-button"

                                              disabled={
                                                handlingRequestId ===
                                                request.id
                                              }

                                              onClick={() =>
                                                void handleJoinRequestAction(
                                                  team,
                                                  request.id,
                                                  'decline'
                                                )
                                              }
                                            >
                                              Decline
                                            </button>


                                          </div>

                                        </div>

                                      )
                                    )
                                  }

                                </div>

                              )
                          }

                        </div>

                      )
                    }


                  </div>

                )
              )}

            </div>

          )}


          {teamDetailsMessage && (

            <p className="team-message">
              {teamDetailsMessage}
            </p>

          )}


          {joinMessage && (

            <p className="team-message">
              {joinMessage}
            </p>

          )}


          {captainMessage && (

            <p className="team-message">
              {captainMessage}
            </p>

          )}

        </section>


      </main>
      <AppFooter />
    </div>
  )
}


export default CourtPage
