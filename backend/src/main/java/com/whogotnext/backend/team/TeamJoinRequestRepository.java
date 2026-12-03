package com.whogotnext.backend.team;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TeamJoinRequestRepository
        extends JpaRepository<TeamJoinRequest, UUID> {

    Optional<TeamJoinRequest>
    findByTeam_IdAndUser_IdAndStatus(
            UUID teamId,
            UUID userId,
            String status
    );

    List<TeamJoinRequest>
    findByTeam_IdAndStatusOrderByRequestedAtAsc(
            UUID teamId,
            String status
    );

    List<TeamJoinRequest>
    findByUser_IdAndStatus(
            UUID userId,
            String status
    );
}