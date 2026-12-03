package com.whogotnext.backend.game;

import java.util.UUID;


public record WinnerVoteRequest(
        UUID winnerTeamId
) {
}