package com.whogotnext.backend.game;

import com.whogotnext.backend.courts.Court;
import com.whogotnext.backend.courts.CourtRepository;
import com.whogotnext.backend.team.Team;
import com.whogotnext.backend.user.User;
import com.whogotnext.backend.user.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;


@Service
public class GameService {

    private final GameRepository gameRepository;

    private final GameEndConfirmationRepository
            gameEndConfirmationRepository;

    private final GamePlayerRepository
            gamePlayerRepository;

    private final GameWinnerVoteRepository
            gameWinnerVoteRepository;

    private final UserRepository userRepository;

    private final CourtRepository courtRepository;


    public GameService(
            GameRepository gameRepository,
            GameEndConfirmationRepository gameEndConfirmationRepository,
            GamePlayerRepository gamePlayerRepository,
            GameWinnerVoteRepository gameWinnerVoteRepository,
            UserRepository userRepository,
            CourtRepository courtRepository
    ) {

        this.gameRepository =
                gameRepository;

        this.gameEndConfirmationRepository =
                gameEndConfirmationRepository;

        this.gamePlayerRepository =
                gamePlayerRepository;

        this.gameWinnerVoteRepository =
                gameWinnerVoteRepository;

        this.userRepository =
                userRepository;

        this.courtRepository =
                courtRepository;
    }


    // ========================================
    // GET CURRENT GAME
    // ========================================

    @Transactional(readOnly = true)
    public CurrentGameResponse getCurrentGame(
            String courtSlug
    ) {

        Court court =
                courtRepository
                        .findBySlug(courtSlug)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Court not found."
                                )
                        );


        List<String> currentStatuses =
                List.of(
                        "ACTIVE",
                        "END_CONFIRMATION",
                        "VOTING"
                );


        Game game =
                gameRepository
                        .findFirstByCourt_IdAndStatusInOrderByStartedAtDesc(
                                court.getId(),
                                currentStatuses
                        )
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "No current game on this court."
                                )
                        );


        long confirmationCount =
                gameEndConfirmationRepository
                        .countByGame_Id(
                                game.getId()
                        );


        return new CurrentGameResponse(
                game.getId(),
                game.getStatus(),

                game.getTeam1().getId(),
                game.getTeam1().getName(),

                game.getTeam2().getId(),
                game.getTeam2().getName(),

                confirmationCount,
                2
        );
    }


    // ========================================
    // CONFIRM GAME OVER
    // ========================================

    @Transactional
    public GameEndStatusResponse confirmGameOver(
            UUID gameId,
            String userEmail
    ) {

        // Find game.
        Game game =
                gameRepository
                        .findById(gameId)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Game not found."
                                )
                        );


        // Find logged-in user.
        User user =
                userRepository
                        .findByEmailIgnoreCase(
                                userEmail
                        )
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "User not found."
                                )
                        );


        // Get both captains.
        UUID team1CaptainId =
                game.getTeam1()
                        .getCaptain()
                        .getId();


        UUID team2CaptainId =
                game.getTeam2()
                        .getCaptain()
                        .getId();


        boolean isTeam1Captain =
                user.getId()
                        .equals(
                                team1CaptainId
                        );


        boolean isTeam2Captain =
                user.getId()
                        .equals(
                                team2CaptainId
                        );


        // Only the two captains can confirm.
        if (
                !isTeam1Captain
                && !isTeam2Captain
        ) {

            throw new IllegalArgumentException(
                    "Only the two team captains can confirm Game Over."
            );
        }


        // Confirmation is only allowed during
        // ACTIVE or END_CONFIRMATION.
        if (
                !game.getStatus()
                        .equals("ACTIVE")
                &&
                !game.getStatus()
                        .equals(
                                "END_CONFIRMATION"
                        )
        ) {

            throw new IllegalArgumentException(
                    "This game is not accepting Game Over confirmations."
            );
        }


        // Prevent the same captain from
        // confirming twice.
        boolean alreadyConfirmed =
                gameEndConfirmationRepository
                        .findByGame_IdAndCaptain_Id(
                                game.getId(),
                                user.getId()
                        )
                        .isPresent();


        if (alreadyConfirmed) {

            throw new IllegalArgumentException(
                    "You already confirmed Game Over."
            );
        }


        // Save confirmation.
        GameEndConfirmation confirmation =
                new GameEndConfirmation(
                        game,
                        user
                );


        gameEndConfirmationRepository.save(
                confirmation
        );


        long confirmationCount =
                gameEndConfirmationRepository
                        .countByGame_Id(
                                game.getId()
                        );


        // First captain confirmed.
        if (confirmationCount == 1) {

            game.setStatus(
                    "END_CONFIRMATION"
            );


            gameRepository.save(
                    game
            );
        }


        // Both captains confirmed.
        if (confirmationCount >= 2) {

            game.setStatus(
                    "VOTING"
            );


            gameRepository.save(
                    game
            );
        }


        return new GameEndStatusResponse(
                game.getId(),
                game.getStatus(),
                confirmationCount,
                2
        );
    }


    // ========================================
    // CAST WINNER VOTE
    // ========================================

    @Transactional
    public GameVoteStatusResponse castWinnerVote(
            UUID gameId,
            UUID winnerTeamId,
            String userEmail
    ) {

        // ------------------------------------
        // Find game
        // ------------------------------------

        Game game =
                gameRepository
                        .findById(gameId)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Game not found."
                                )
                        );


        // ------------------------------------
        // Voting must be open
        // ------------------------------------

        if (
                !game.getStatus()
                        .equals("VOTING")
        ) {

            throw new IllegalArgumentException(
                    "Winner voting is not open for this game."
            );
        }


        // ------------------------------------
        // Find logged-in user
        // ------------------------------------

        User user =
                userRepository
                        .findByEmailIgnoreCase(
                                userEmail
                        )
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "User not found."
                                )
                        );


        // ------------------------------------
        // Only players registered in this
        // game are allowed to vote.
        // ------------------------------------

        boolean playedInGame =
                gamePlayerRepository
                        .existsByGame_IdAndUser_Id(
                                gameId,
                                user.getId()
                        );


        if (!playedInGame) {

            throw new IllegalArgumentException(
                    "Only players registered in this game can vote."
            );
        }


        // ------------------------------------
        // One vote per player
        // ------------------------------------

        boolean alreadyVoted =
                gameWinnerVoteRepository
                        .findByGame_IdAndVoter_Id(
                                gameId,
                                user.getId()
                        )
                        .isPresent();


        if (alreadyVoted) {

            throw new IllegalArgumentException(
                    "You already voted in this game."
            );
        }


        // ------------------------------------
        // The vote must be for Team 1
        // or Team 2 from this exact game.
        // ------------------------------------

        Team selectedWinner;


        if (
                game.getTeam1()
                        .getId()
                        .equals(winnerTeamId)
        ) {

            selectedWinner =
                    game.getTeam1();

        } else if (
                game.getTeam2()
                        .getId()
                        .equals(winnerTeamId)
        ) {

            selectedWinner =
                    game.getTeam2();

        } else {

            throw new IllegalArgumentException(
                    "You can only vote for one of the two teams in this game."
            );
        }


        // ------------------------------------
        // Save player's vote
        // ------------------------------------

        GameWinnerVote vote =
                new GameWinnerVote(
                        game,
                        user,
                        selectedWinner
                );


        gameWinnerVoteRepository.save(
                vote
        );


        // ------------------------------------
        // Count eligible voters
        // ------------------------------------

        int eligibleVoters =
                gamePlayerRepository
                        .findByGame_IdOrderByIdAsc(
                                gameId
                        )
                        .size();


        // ------------------------------------
        // Count votes
        // ------------------------------------

        long votesReceived =
                gameWinnerVoteRepository
                        .countByGame_Id(
                                gameId
                        );


        long team1Votes =
                gameWinnerVoteRepository
                        .countByGame_IdAndWinnerTeam_Id(
                                gameId,
                                game.getTeam1()
                                        .getId()
                        );


        long team2Votes =
                gameWinnerVoteRepository
                        .countByGame_IdAndWinnerTeam_Id(
                                gameId,
                                game.getTeam2()
                                        .getId()
                        );


        UUID finalWinnerTeamId = null;

        String finalWinnerTeamName = null;


        // ------------------------------------
        // Wait until every registered player
        // has voted before finalizing.
        // ------------------------------------

        if (
                votesReceived >=
                eligibleVoters
        ) {

            // Team 1 wins.
            if (
                    team1Votes >
                    team2Votes
            ) {

                game.setWinnerTeam(
                        game.getTeam1()
                );

                game.setStatus(
                        "FINISHED"
                );

                game.setEndedAt(
                        OffsetDateTime.now()
                );


                finalWinnerTeamId =
                        game.getTeam1()
                                .getId();

                finalWinnerTeamName =
                        game.getTeam1()
                                .getName();
            }


            // Team 2 wins.
            else if (
                    team2Votes >
                    team1Votes
            ) {

                game.setWinnerTeam(
                        game.getTeam2()
                );

                game.setStatus(
                        "FINISHED"
                );

                game.setEndedAt(
                        OffsetDateTime.now()
                );


                finalWinnerTeamId =
                        game.getTeam2()
                                .getId();

                finalWinnerTeamName =
                        game.getTeam2()
                                .getName();
            }


            // Tie vote.
            else {

                game.setStatus(
                        "DISPUTED"
                );

                game.setEndedAt(
                        OffsetDateTime.now()
                );
            }


            gameRepository.save(
                    game
            );
        }


        return new GameVoteStatusResponse(
                game.getId(),
                game.getStatus(),

                votesReceived,
                eligibleVoters,

                team1Votes,
                team2Votes,

                finalWinnerTeamId,
                finalWinnerTeamName
        );
    }
}