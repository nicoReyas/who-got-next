package com.whogotnext.backend.team;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface TeamMemberRepository
        extends JpaRepository<TeamMember, UUID> {

    long countByTeam_Id(UUID teamId);

    List<TeamMember>
    findByTeam_IdOrderByJoinedAtAsc(
            UUID teamId
    );

    boolean existsByTeam_Court_IdAndUser_IdAndTeam_StatusIn(
            UUID courtId,
            UUID userId,
            List<String> statuses
    );
}