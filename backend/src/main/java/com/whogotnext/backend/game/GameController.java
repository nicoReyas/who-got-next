package com.whogotnext.backend.game;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;


@RestController
@RequestMapping("/api/games")
public class GameController {

    private final GameService gameService;


    public GameController(
            GameService gameService
    ) {
        this.gameService = gameService;
    }


    // ========================================
    // GET CURRENT GAME FOR COURT
    // ========================================

    @GetMapping("/court/{courtSlug}/current")
    public ResponseEntity<?> getCurrentGame(
            @PathVariable String courtSlug
    ) {

        try {

            CurrentGameResponse response =
                    gameService.getCurrentGame(
                            courtSlug
                    );


            return ResponseEntity.ok(
                    response
            );


        } catch (IllegalArgumentException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            exception.getMessage()
                    );
        }
    }


    // ========================================
    // CONFIRM GAME OVER
    // ========================================

    @PostMapping("/{gameId}/confirm-over")
    public ResponseEntity<?> confirmGameOver(
            @PathVariable UUID gameId,
            Authentication authentication
    ) {

        try {

            GameEndStatusResponse response =
                    gameService.confirmGameOver(
                            gameId,
                            authentication.getName()
                    );


            return ResponseEntity.ok(
                    response
            );


        } catch (IllegalArgumentException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            exception.getMessage()
                    );
        }
    }


    // ========================================
    // CAST WINNER VOTE
    // ========================================

    @PostMapping("/{gameId}/winner-votes")
    public ResponseEntity<?> castWinnerVote(
            @PathVariable UUID gameId,
            @RequestBody WinnerVoteRequest request,
            Authentication authentication
    ) {

        try {

            GameVoteStatusResponse response =
                    gameService.castWinnerVote(
                            gameId,
                            request.winnerTeamId(),
                            authentication.getName()
                    );


            return ResponseEntity.ok(
                    response
            );


        } catch (IllegalArgumentException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            exception.getMessage()
                    );
        }
    }
}