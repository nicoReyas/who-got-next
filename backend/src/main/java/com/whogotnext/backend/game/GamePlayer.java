package com.whogotnext.backend.game;

import com.whogotnext.backend.team.Team;
import com.whogotnext.backend.user.User;

import jakarta.persistence.*;

import org.hibernate.annotations.UuidGenerator;

import java.util.UUID;


@Entity
@Table(name = "game_players")
public class GamePlayer {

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
            name = "team_id",
            nullable = false
    )
    private Team team;


    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "user_id",
            nullable = false
    )
    private User user;


    // JPA needs an empty constructor.
    public GamePlayer() {
    }


    public GamePlayer(
            Game game,
            Team team,
            User user
    ) {
        this.game = game;
        this.team = team;
        this.user = user;
    }


    public UUID getId() {
        return id;
    }


    public Game getGame() {
        return game;
    }


    public Team getTeam() {
        return team;
    }


    public User getUser() {
        return user;
    }
}