-- =========================================================
-- TEAMS
-- =========================================================

CREATE TABLE teams (
    id UUID PRIMARY KEY,

    court_id UUID NOT NULL,
    captain_id UUID NOT NULL,

    name VARCHAR(50) NOT NULL,

    -- Optional team password.
    -- If a password exists, we will store a BCrypt hash,
    -- never the actual password.
    password_hash VARCHAR(255),

    status VARCHAR(30) NOT NULL DEFAULT 'FORMING',

    created_at TIMESTAMP WITH TIME ZONE
        NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- This will be filled in when the team reaches 5 players.
    ready_at TIMESTAMP WITH TIME ZONE,

    CONSTRAINT fk_team_court
        FOREIGN KEY (court_id)
        REFERENCES courts(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_team_captain
        FOREIGN KEY (captain_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT chk_team_status
        CHECK (
            status IN (
                'FORMING',
                'READY',
                'WAITING_FOR_OPPONENT',
                'QUEUED',
                'PLAYING',
                'FINISHED'
            )
        )
);


-- =========================================================
-- TEAM MEMBERS
-- =========================================================

CREATE TABLE team_members (
    id UUID PRIMARY KEY,

    team_id UUID NOT NULL,
    user_id UUID NOT NULL,

    joined_at TIMESTAMP WITH TIME ZONE
        NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_team_member_team
        FOREIGN KEY (team_id)
        REFERENCES teams(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_team_member_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    -- Prevent the same person from being inserted twice
    -- into the exact same team.
    CONSTRAINT uq_team_member
        UNIQUE (team_id, user_id)
);


-- =========================================================
-- TEAM JOIN REQUESTS
-- =========================================================

CREATE TABLE team_join_requests (
    id UUID PRIMARY KEY,

    team_id UUID NOT NULL,
    user_id UUID NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',

    requested_at TIMESTAMP WITH TIME ZONE
        NOT NULL DEFAULT CURRENT_TIMESTAMP,

    responded_at TIMESTAMP WITH TIME ZONE,

    CONSTRAINT fk_join_request_team
        FOREIGN KEY (team_id)
        REFERENCES teams(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_join_request_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT chk_join_request_status
        CHECK (
            status IN (
                'PENDING',
                'ACCEPTED',
                'DECLINED',
                'CANCELLED'
            )
        )
);


-- =========================================================
-- INDEXES
-- =========================================================

-- A user cannot have two pending requests
-- to the same team at the same time.
CREATE UNIQUE INDEX uq_pending_team_join_request
    ON team_join_requests(team_id, user_id)
    WHERE status = 'PENDING';


-- Helps us quickly find all teams for a court.
CREATE INDEX idx_teams_court
    ON teams(court_id);


-- Helps us quickly find teams captained by a user.
CREATE INDEX idx_teams_captain
    ON teams(captain_id);


-- Helps us quickly load everyone on a team.
CREATE INDEX idx_team_members_team
    ON team_members(team_id);


-- Helps us quickly find which team a user belongs to.
CREATE INDEX idx_team_members_user
    ON team_members(user_id);


-- Helps captains quickly load requests for their team.
CREATE INDEX idx_join_requests_team
    ON team_join_requests(team_id);


-- Helps users quickly load their own requests.
CREATE INDEX idx_join_requests_user
    ON team_join_requests(user_id);