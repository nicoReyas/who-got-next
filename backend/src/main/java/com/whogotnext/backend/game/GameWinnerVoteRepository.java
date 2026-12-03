package com.whogotnext.backend.game;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;


public interface GameWinnerVoteRepository
        extends JpaRepository<GameWinnerVote, UUID> {

    Optional<GameWinnerVote>
    findByGame_IdAndVoter_Id(
            UUID gameId,
            UUID voterId
    );


    List<GameWinnerVote>
    findByGame_IdOrderByVotedAtAsc(
            UUID gameId
    );


    long countByGame_Id(
            UUID gameId
    );


    long countByGame_IdAndWinnerTeam_Id(
            UUID gameId,
            UUID winnerTeamId
    );
}