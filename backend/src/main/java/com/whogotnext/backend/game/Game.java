package com.whogotnext.backend.game;

import com.whogotnext.backend.courts.Court;
import com.whogotnext.backend.team.Team;

import jakarta.persistence.*;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UuidGenerator;

import java.time.OffsetDateTime;
import java.util.UUID;


@Entity
@Table(name = "games")
public class Game {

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
            name = "court_id",
            nullable = false
    )
    private Court court;


    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "team1_id",
            nullable = false
    )
    private Team team1;


    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "team2_id",
            nullable = false
    )
    private Team team2;


    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "winner_team_id"
    )
    private Team winnerTeam;


    @Column(
            name = "status",
            nullable = false,
            length = 30
    )
    private String status = "ACTIVE";


    @CreationTimestamp
    @Column(
            name = "started_at",
            nullable = false,
            updatable = false
    )
    private OffsetDateTime startedAt;


    @Column(name = "ended_at")
    private OffsetDateTime endedAt;


    // JPA needs an empty constructor.
    public Game() {
    }


    public Game(
            Court court,
            Team team1,
            Team team2
    ) {
        this.court = court;
        this.team1 = team1;
        this.team2 = team2;
        this.status = "ACTIVE";
    }


    public UUID getId() {
        return id;
    }


    public Court getCourt() {
        return court;
    }


    public Team getTeam1() {
        return team1;
    }


    public Team getTeam2() {
        return team2;
    }


    public Team getWinnerTeam() {
        return winnerTeam;
    }


    public String getStatus() {
        return status;
    }


    public OffsetDateTime getStartedAt() {
        return startedAt;
    }


    public OffsetDateTime getEndedAt() {
        return endedAt;
    }


    public void setWinnerTeam(
            Team winnerTeam
    ) {
        this.winnerTeam = winnerTeam;
    }


    public void setStatus(
            String status
    ) {
        this.status = status;
    }


    public void setEndedAt(
            OffsetDateTime endedAt
    ) {
        this.endedAt = endedAt;
    }
}