package com.whogotnext.backend.team;

import java.time.OffsetDateTime;
import java.util.UUID;

public record TeamJoinRequestResponse(

        UUID id,

        UUID teamId,
        String teamName,

        UUID userId,
        String username,
        String displayName,

        String status,

        OffsetDateTime requestedAt

) {
}