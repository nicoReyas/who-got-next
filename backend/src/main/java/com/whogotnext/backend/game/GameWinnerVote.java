package com.whogotnext.backend.game;

import com.whogotnext.backend.team.Team;
import com.whogotnext.backend.user.User;

import jakarta.persistence.*;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UuidGenerator;

import java.time.OffsetDateTime;
import java.util.UUID;


@Entity
@Table(name = "game_winner_votes")
public class GameWinnerVote {

    @Id
    @UuidGenerator
    @Column(
            name = "id",
            nullable = false,
            updatable = false
    )
    private UUID id;


    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "game_id",
            nullable = false
    )
    private Game game;


    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "voter_user_id",
            nullable = false
    )
    private User voter;


    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "winner_team_id",
            nullable = false
    )
    private Team winnerTeam;


    @CreationTimestamp
    @Column(
            name = "voted_at",
            nullable = false,
            updatable = false
    )
    private OffsetDateTime votedAt;


    // JPA needs an empty constructor.
    public GameWinnerVote() {
    }


    public GameWinnerVote(
            Game game,
            User voter,
            Team winnerTeam
    ) {
        this.game = game;
        this.voter = voter;
        this.winnerTeam = winnerTeam;
    }


    public UUID getId() {
        return id;
    }


    public Game getGame() {
        return game;
    }


    public User getVoter() {
        return voter;
    }


    public Team getWinnerTeam() {
        return winnerTeam;
    }


    public OffsetDateTime getVotedAt() {
        return votedAt;
    }
}