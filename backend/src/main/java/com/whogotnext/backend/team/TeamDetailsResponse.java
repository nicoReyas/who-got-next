package com.whogotnext.backend.team;

import java.util.List;
import java.util.UUID;

public record TeamDetailsResponse(
        UUID id,
        String name,
        String status,

        UUID courtId,
        String courtName,

        UUID captainId,
        String captainUsername,

        int memberCount,
        boolean hasPassword,

        List<TeamMemberResponse> members
) {
}