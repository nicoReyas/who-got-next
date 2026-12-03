package com.whogotnext.backend.team;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;
import java.util.List;

@RestController
@RequestMapping("/api/courts/{courtSlug}/teams")
public class TeamController {

    private final TeamService teamService;

    public TeamController(
            TeamService teamService
    ) {
        this.teamService = teamService;
    }

    @GetMapping
    public ResponseEntity<?> getTeams(
            @PathVariable String courtSlug
    ) {

        try {

            List<TeamResponse> teams =
                    teamService.getTeamsForCourt(
                            courtSlug
                    );

            return ResponseEntity.ok(teams);

        } catch (IllegalArgumentException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }

    @GetMapping("/{teamId}")
    public ResponseEntity<?> getTeamDetails(
        @PathVariable String courtSlug,
        @PathVariable UUID teamId
) {

    try {

        TeamDetailsResponse team =
                teamService.getTeamDetails(
                        courtSlug,
                        teamId
                );


        return ResponseEntity.ok(
                team
        );


    } catch (IllegalArgumentException exception) {

        return ResponseEntity
                .badRequest()
                .body(exception.getMessage());
    }
}

    @PostMapping
    public ResponseEntity<?> createTeam(
            @PathVariable String courtSlug,
            @Valid @RequestBody CreateTeamRequest request,
            Authentication authentication
    ) {

        try {

            TeamResponse team =
                    teamService.createTeam(
                            courtSlug,
                            authentication.getName(),
                            request
                    );

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(team);

        } catch (IllegalArgumentException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }

    @PostMapping("/{teamId}/join-requests")
    public ResponseEntity<?> requestToJoinTeam(
        @PathVariable UUID teamId,
        @Valid @RequestBody JoinTeamRequest request,
        Authentication authentication
) {

    try {

        TeamJoinRequestResponse joinRequest =
                teamService.requestToJoinTeam(
                        teamId,
                        authentication.getName(),
                        request
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(joinRequest);

    } catch (IllegalArgumentException exception) {

        return ResponseEntity
                .badRequest()
                .body(exception.getMessage());
    }
}

    @GetMapping("/{teamId}/join-requests")
    public ResponseEntity<?> getJoinRequests(
                @PathVariable UUID teamId,
                Authentication authentication
        ) {

        try {

                List<TeamJoinRequestResponse> requests =
                        teamService.getPendingJoinRequests(
                                teamId,
                                authentication.getName()
                        );

                return ResponseEntity.ok(
                        requests
                );

        } catch (IllegalArgumentException exception) {

                return ResponseEntity
                        .badRequest()
                        .body(exception.getMessage());
        }
        }

    @PostMapping("/{teamId}/join-requests/{requestId}/accept")
    public ResponseEntity<?> acceptJoinRequest(
                @PathVariable UUID teamId,
                @PathVariable UUID requestId,
                Authentication authentication
        ) {

        try {

                TeamJoinRequestResponse response =
                        teamService.acceptJoinRequest(
                                teamId,
                                requestId,
                                authentication.getName()
                        );

                return ResponseEntity.ok(
                        response
                );

        } catch (IllegalArgumentException exception) {

                return ResponseEntity
                        .badRequest()
                        .body(exception.getMessage());
        }
        }

    @PostMapping("/{teamId}/join-requests/{requestId}/decline")
    public ResponseEntity<?> declineJoinRequest(
                @PathVariable UUID teamId,
                @PathVariable UUID requestId,
                Authentication authentication
        ) {

        try {

                TeamJoinRequestResponse response =
                        teamService.declineJoinRequest(
                                teamId,
                                requestId,
                                authentication.getName()
                        );

                return ResponseEntity.ok(
                        response
                );

        } catch (IllegalArgumentException exception) {

                return ResponseEntity
                        .badRequest()
                        .body(exception.getMessage());
        }
        }
}

