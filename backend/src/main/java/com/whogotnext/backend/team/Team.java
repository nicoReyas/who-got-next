package com.whogotnext.backend.team;

import com.whogotnext.backend.courts.Court;
import com.whogotnext.backend.user.User;
import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UuidGenerator;

import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "teams")
public class Team {

    @Id
    @UuidGenerator
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "court_id", nullable = false)
    private Court court;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "captain_id", nullable = false)
    private User captain;

    @Column(name = "name", nullable = false, length = 50)
    private String name;

    @Column(name = "password_hash", length = 255)
    private String passwordHash;

    @Column(name = "status", nullable = false, length = 30)
    private String status = "FORMING";

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @Column(name = "ready_at")
    private OffsetDateTime readyAt;

    public Team() {
    }

    public Team(
            Court court,
            User captain,
            String name,
            String passwordHash
    ) {
        this.court = court;
        this.captain = captain;
        this.name = name;
        this.passwordHash = passwordHash;
        this.status = "FORMING";
    }

    public UUID getId() {
        return id;
    }

    public Court getCourt() {
        return court;
    }

    public User getCaptain() {
        return captain;
    }

    public String getName() {
        return name;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public String getStatus() {
        return status;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public OffsetDateTime getReadyAt() {
        return readyAt;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public void setReadyAt(OffsetDateTime readyAt) {
        this.readyAt = readyAt;
    }
}