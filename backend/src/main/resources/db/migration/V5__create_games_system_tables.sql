CREATE TABLE games (
    id UUID PRIMARY KEY,

    court_id UUID NOT NULL,

    team1_id UUID NOT NULL,
    team2_id UUID NOT NULL,

    winner_team_id UUID,

    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',

    started_at TIMESTAMP WITH TIME ZONE
        NOT NULL DEFAULT CURRENT_TIMESTAMP,

    ended_at TIMESTAMP WITH TIME ZONE,

    CONSTRAINT fk_game_court
        FOREIGN KEY (court_id)
        REFERENCES courts(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_game_team1
        FOREIGN KEY (team1_id)
        REFERENCES teams(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_game_team2
        FOREIGN KEY (team2_id)
        REFERENCES teams(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_game_winner
        FOREIGN KEY (winner_team_id)
        REFERENCES teams(id)
        ON DELETE SET NULL,

    CONSTRAINT chk_game_teams_different
        CHECK (team1_id <> team2_id),

    CONSTRAINT chk_game_status
        CHECK (
            status IN (
                'ACTIVE',
                'END_CONFIRMATION',
                'VOTING',
                'FINISHED',
                'DISPUTED'
            )
        )
);


CREATE TABLE game_players (
    id UUID PRIMARY KEY,

    game_id UUID NOT NULL,
    team_id UUID NOT NULL,
    user_id UUID NOT NULL,

    CONSTRAINT fk_game_player_game
        FOREIGN KEY (game_id)
        REFERENCES games(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_game_player_team
        FOREIGN KEY (team_id)
        REFERENCES teams(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_game_player_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT uq_game_player
        UNIQUE (game_id, user_id)
);


CREATE TABLE game_end_confirmations (
    id UUID PRIMARY KEY,

    game_id UUID NOT NULL,
    captain_user_id UUID NOT NULL,

    confirmed_at TIMESTAMP WITH TIME ZONE
        NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_end_confirmation_game
        FOREIGN KEY (game_id)
        REFERENCES games(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_end_confirmation_captain
        FOREIGN KEY (captain_user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT uq_game_captain_confirmation
        UNIQUE (game_id, captain_user_id)
);


CREATE TABLE game_winner_votes (
    id UUID PRIMARY KEY,

    game_id UUID NOT NULL,
    voter_user_id UUID NOT NULL,
    winner_team_id UUID NOT NULL,

    voted_at TIMESTAMP WITH TIME ZONE
        NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_winner_vote_game
        FOREIGN KEY (game_id)
        REFERENCES games(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_winner_vote_user
        FOREIGN KEY (voter_user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_winner_vote_team
        FOREIGN KEY (winner_team_id)
        REFERENCES teams(id)
        ON DELETE CASCADE,

    CONSTRAINT uq_game_winner_vote
        UNIQUE (game_id, voter_user_id)
);


CREATE INDEX idx_games_court
    ON games(court_id);

CREATE INDEX idx_games_status
    ON games(status);

CREATE INDEX idx_game_players_game
    ON game_players(game_id);

CREATE INDEX idx_game_players_user
    ON game_players(user_id);

CREATE INDEX idx_end_confirmations_game
    ON game_end_confirmations(game_id);

CREATE INDEX idx_winner_votes_game
    ON game_winner_votes(game_id);