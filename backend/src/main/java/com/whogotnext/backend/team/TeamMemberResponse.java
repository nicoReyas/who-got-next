package com.whogotnext.backend.team;

import java.time.OffsetDateTime;
import java.util.UUID;

public record TeamMemberResponse(
        UUID userId,
        String username,
        String displayName,
        boolean captain,
        OffsetDateTime joinedAt
) {
}