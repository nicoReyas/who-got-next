package com.whogotnext.backend.game;

import java.util.UUID;


public record GameEndStatusResponse(
        UUID gameId,
        String status,
        long confirmationsReceived,
        int confirmationsRequired
) {
}