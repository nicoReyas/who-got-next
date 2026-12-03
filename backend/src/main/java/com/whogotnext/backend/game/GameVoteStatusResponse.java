package com.whogotnext.backend.game;

import java.util.UUID;


public record GameVoteStatusResponse(

        UUID gameId,
        String status,

        long votesReceived,
        int eligibleVoters,

        long team1Votes,
        long team2Votes,

        UUID winnerTeamId,
        String winnerTeamName

) {
}