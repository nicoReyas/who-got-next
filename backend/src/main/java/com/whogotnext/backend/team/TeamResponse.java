package com.whogotnext.backend.team;

import java.util.UUID;

public record TeamResponse(
        UUID id,
        String name,
        String status,
        UUID courtId,
        String courtName,
        UUID captainId,
        String captainUsername,
        int memberCount,
        boolean hasPassword
) {
}