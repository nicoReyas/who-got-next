package com.whogotnext.backend.game;

import com.whogotnext.backend.user.User;

import jakarta.persistence.*;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UuidGenerator;

import java.time.OffsetDateTime;
import java.util.UUID;


@Entity
@Table(name = "game_end_confirmations")
public class GameEndConfirmation {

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
            name = "captain_user_id",
            nullable = false
    )
    private User captain;


    @CreationTimestamp
    @Column(
            name = "confirmed_at",
            nullable = false,
            updatable = false
    )
    private OffsetDateTime confirmedAt;


    // JPA needs an empty constructor.
    public GameEndConfirmation() {
    }


    public GameEndConfirmation(
            Game game,
            User captain
    ) {
        this.game = game;
        this.captain = captain;
    }


    public UUID getId() {
        return id;
    }


    public Game getGame() {
        return game;
    }


    public User getCaptain() {
        return captain;
    }


    public OffsetDateTime getConfirmedAt() {
        return confirmedAt;
    }
}