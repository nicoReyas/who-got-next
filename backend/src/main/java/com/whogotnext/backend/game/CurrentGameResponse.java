package com.whogotnext.backend.game;

import java.util.UUID;


public record CurrentGameResponse(
        UUID gameId,
        String status,

        UUID team1Id,
        String team1Name,

        UUID team2Id,
        String team2Name,

        long confirmationsReceived,
        int confirmationsRequired
) {
}