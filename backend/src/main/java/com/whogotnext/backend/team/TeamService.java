package com.whogotnext.backend.team;
import java.time.OffsetDateTime;

import com.whogotnext.backend.courts.Court;
import com.whogotnext.backend.courts.CourtRepository;
import com.whogotnext.backend.user.User;
import com.whogotnext.backend.user.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.whogotnext.backend.game.Game;
import com.whogotnext.backend.game.GameRepository;
import com.whogotnext.backend.game.GamePlayer;
import com.whogotnext.backend.game.GamePlayerRepository;


import java.util.List;
import java.util.UUID;

@Service
public class TeamService {

    private final TeamRepository teamRepository;
    private final TeamMemberRepository teamMemberRepository;
    private final CourtRepository courtRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final TeamJoinRequestRepository teamJoinRequestRepository;
    private final GameRepository gameRepository;
    private final GamePlayerRepository gamePlayerRepository;

    public TeamService(
            TeamRepository teamRepository,
            TeamMemberRepository teamMemberRepository,
            CourtRepository courtRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            TeamJoinRequestRepository teamJoinRequestRepository,
            GameRepository gameRepository,
            GamePlayerRepository gamePlayerRepository


    ) {
        this.teamRepository = teamRepository;
        this.teamMemberRepository = teamMemberRepository;
        this.courtRepository = courtRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.teamJoinRequestRepository = teamJoinRequestRepository;
        this.gameRepository = gameRepository;
        this.gamePlayerRepository = gamePlayerRepository;
    }

    @Transactional
    public TeamResponse createTeam(
            String courtSlug,
            String userEmail,
            CreateTeamRequest request
    ) {

        Court court = courtRepository.findBySlug(courtSlug)
                .orElseThrow(() ->
                        new IllegalArgumentException("Court not found.")
                );

        User captain = userRepository.findByEmailIgnoreCase(userEmail)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found.")
                );

        List<String> activeStatuses = List.of(
                "FORMING",
                "READY",
                "WAITING_FOR_OPPONENT",
                "QUEUED",
                "PLAYING"
        );

        boolean alreadyOnTeam =
                teamMemberRepository
                        .existsByTeam_Court_IdAndUser_IdAndTeam_StatusIn(
                                court.getId(),
                                captain.getId(),
                                activeStatuses
                        );

        if (alreadyOnTeam) {
            throw new IllegalArgumentException(
                    "You are already on an active team for this court."
            );
        }

        String cleanedName = request.name().trim();

        String passwordHash = null;

        if (
                request.password() != null
                && !request.password().isBlank()
        ) {
            passwordHash =
                    passwordEncoder.encode(
                            request.password()
                    );
        }

        Team team = new Team(
                court,
                captain,
                cleanedName,
                passwordHash
        );

        Team savedTeam =
                teamRepository.save(team);

        TeamMember captainMembership =
                new TeamMember(
                        savedTeam,
                        captain
                );

        teamMemberRepository.save(
                captainMembership
        );

        return toResponse(savedTeam);
    }

    @Transactional
    public TeamJoinRequestResponse requestToJoinTeam(
        UUID teamId,
        String userEmail,
        JoinTeamRequest request
) {

    Team team = teamRepository.findById(teamId)
            .orElseThrow(() ->
                    new IllegalArgumentException(
                            "Team not found."
                    )
            );

    User user =
            userRepository
                    .findByEmailIgnoreCase(userEmail)
                    .orElseThrow(() ->
                            new IllegalArgumentException(
                                    "User not found."
                            )
                    );


    if (!team.getStatus().equals("FORMING")) {
        throw new IllegalArgumentException(
                "This team is no longer looking for players."
        );
    }


    long memberCount =
            teamMemberRepository
                    .countByTeam_Id(team.getId());

    if (memberCount >= 5) {
        throw new IllegalArgumentException(
                "This team is already full."
        );
    }


    if (
            team.getCaptain()
                    .getId()
                    .equals(user.getId())
    ) {
        throw new IllegalArgumentException(
                "You are already the captain of this team."
        );
    }


    List<String> activeStatuses = List.of(
            "FORMING",
            "READY",
            "WAITING_FOR_OPPONENT",
            "QUEUED",
            "PLAYING"
    );


    boolean alreadyOnTeam =
            teamMemberRepository
                    .existsByTeam_Court_IdAndUser_IdAndTeam_StatusIn(
                            team.getCourt().getId(),
                            user.getId(),
                            activeStatuses
                    );


    if (alreadyOnTeam) {
        throw new IllegalArgumentException(
                "You are already on an active team for this court."
        );
    }


    boolean alreadyRequested =
            teamJoinRequestRepository
                    .findByTeam_IdAndUser_IdAndStatus(
                            team.getId(),
                            user.getId(),
                            "PENDING"
                    )
                    .isPresent();


    if (alreadyRequested) {
        throw new IllegalArgumentException(
                "You already requested to join this team."
        );
    }


    if (team.getPasswordHash() != null) {

        if (
                request.password() == null
                || request.password().isBlank()
        ) {
            throw new IllegalArgumentException(
                    "This team requires a password."
            );
        }


        boolean passwordMatches =
                passwordEncoder.matches(
                        request.password(),
                        team.getPasswordHash()
                );


        if (!passwordMatches) {
            throw new IllegalArgumentException(
                    "Incorrect team password."
            );
        }
    }


    TeamJoinRequest joinRequest =
            new TeamJoinRequest(
                    team,
                    user
            );


    TeamJoinRequest savedRequest =
            teamJoinRequestRepository
                    .save(joinRequest);


    return new TeamJoinRequestResponse(
            savedRequest.getId(),

            team.getId(),
            team.getName(),

            user.getId(),
            user.getUsername(),
            user.getDisplayName(),

            savedRequest.getStatus(),

            savedRequest.getRequestedAt()
    );
}

    @Transactional(readOnly = true)
    public List<TeamJoinRequestResponse> getPendingJoinRequests(
        UUID teamId,
        String captainEmail
) {

    Team team = teamRepository.findById(teamId)
            .orElseThrow(() ->
                    new IllegalArgumentException(
                            "Team not found."
                    )
            );

    User captain =
            userRepository
                    .findByEmailIgnoreCase(captainEmail)
                    .orElseThrow(() ->
                            new IllegalArgumentException(
                                    "User not found."
                            )
                    );

    if (
            !team.getCaptain()
                    .getId()
                    .equals(captain.getId())
    ) {
        throw new IllegalArgumentException(
                "Only the team captain can view join requests."
        );
    }

    return teamJoinRequestRepository
            .findByTeam_IdAndStatusOrderByRequestedAtAsc(
                    teamId,
                    "PENDING"
            )
            .stream()
            .map(this::toJoinRequestResponse)
            .toList();
}

    @Transactional
    public TeamJoinRequestResponse acceptJoinRequest(
        UUID teamId,
        UUID requestId,
        String captainEmail
) {

    Team team = teamRepository.findById(teamId)
            .orElseThrow(() ->
                    new IllegalArgumentException(
                            "Team not found."
                    )
            );

    User captain =
            userRepository
                    .findByEmailIgnoreCase(captainEmail)
                    .orElseThrow(() ->
                            new IllegalArgumentException(
                                    "User not found."
                            )
                    );

    if (
            !team.getCaptain()
                    .getId()
                    .equals(captain.getId())
    ) {
        throw new IllegalArgumentException(
                "Only the team captain can accept requests."
        );
    }

    TeamJoinRequest joinRequest =
            teamJoinRequestRepository
                    .findById(requestId)
                    .orElseThrow(() ->
                            new IllegalArgumentException(
                                    "Join request not found."
                            )
                    );

    if (
            !joinRequest.getTeam()
                    .getId()
                    .equals(teamId)
    ) {
        throw new IllegalArgumentException(
                "This request does not belong to this team."
        );
    }

    if (!joinRequest.getStatus().equals("PENDING")) {
        throw new IllegalArgumentException(
                "This request has already been handled."
        );
    }

    if (!team.getStatus().equals("FORMING")) {
        throw new IllegalArgumentException(
                "This team is no longer accepting players."
        );
    }

    long memberCount =
            teamMemberRepository
                    .countByTeam_Id(teamId);

    if (memberCount >= 5) {
        throw new IllegalArgumentException(
                "This team is already full."
        );
    }

    User requestingUser =
            joinRequest.getUser();

    List<String> activeStatuses = List.of(
            "FORMING",
            "READY",
            "WAITING_FOR_OPPONENT",
            "QUEUED",
            "PLAYING"
    );

    boolean alreadyOnTeam =
            teamMemberRepository
                    .existsByTeam_Court_IdAndUser_IdAndTeam_StatusIn(
                            team.getCourt().getId(),
                            requestingUser.getId(),
                            activeStatuses
                    );

    if (alreadyOnTeam) {
        throw new IllegalArgumentException(
                "This player is already on an active team for this court."
        );
    }

    TeamMember newMember =
            new TeamMember(
                    team,
                    requestingUser
            );

    teamMemberRepository.save(newMember);

    joinRequest.setStatus("ACCEPTED");
    joinRequest.setRespondedAt(
            OffsetDateTime.now()
    );

    teamJoinRequestRepository.save(
            joinRequest
    );

    long newMemberCount =
        memberCount + 1;

    if (newMemberCount == 5) {
        
        moveFullTeamIntoCourtFlow(team);
    }

    return toJoinRequestResponse(
            joinRequest
    );
}

    @Transactional
    public TeamJoinRequestResponse declineJoinRequest(
        UUID teamId,
        UUID requestId,
        String captainEmail
) {

    Team team = teamRepository.findById(teamId)
            .orElseThrow(() ->
                    new IllegalArgumentException(
                            "Team not found."
                    )
            );

    User captain =
            userRepository
                    .findByEmailIgnoreCase(captainEmail)
                    .orElseThrow(() ->
                            new IllegalArgumentException(
                                    "User not found."
                            )
                    );

    if (
            !team.getCaptain()
                    .getId()
                    .equals(captain.getId())
    ) {
        throw new IllegalArgumentException(
                "Only the team captain can decline requests."
        );
    }

    TeamJoinRequest joinRequest =
            teamJoinRequestRepository
                    .findById(requestId)
                    .orElseThrow(() ->
                            new IllegalArgumentException(
                                    "Join request not found."
                            )
                    );

    if (
            !joinRequest.getTeam()
                    .getId()
                    .equals(teamId)
    ) {
        throw new IllegalArgumentException(
                "This request does not belong to this team."
        );
    }

    if (!joinRequest.getStatus().equals("PENDING")) {
        throw new IllegalArgumentException(
                "This request has already been handled."
        );
    }

    joinRequest.setStatus("DECLINED");

    joinRequest.setRespondedAt(
            OffsetDateTime.now()
    );

    teamJoinRequestRepository.save(
            joinRequest
    );

    return toJoinRequestResponse(
            joinRequest
    );
}

    @Transactional(readOnly = true)
    public List<TeamResponse> getTeamsForCourt(
            String courtSlug
    ) {

        Court court = courtRepository.findBySlug(courtSlug)
                .orElseThrow(() ->
                        new IllegalArgumentException("Court not found.")
                );

        return teamRepository
                .findByCourt_IdOrderByCreatedAtAsc(court.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public TeamDetailsResponse getTeamDetails(
        String courtSlug,
        UUID teamId
) {

    Team team = teamRepository.findById(teamId)
            .orElseThrow(() ->
                    new IllegalArgumentException(
                            "Team not found."
                    )
            );


    // Make sure the team actually belongs
    // to the court in the URL.
    if (
            !team.getCourt()
                    .getSlug()
                    .equals(courtSlug)
    ) {
        throw new IllegalArgumentException(
                "Team does not belong to this court."
        );
    }


    List<TeamMember> members =
            teamMemberRepository
                    .findByTeam_IdOrderByJoinedAtAsc(
                            teamId
                    );


    List<TeamMemberResponse> memberResponses =
            members.stream()
                    .map(member -> {

                        User memberUser =
                                member.getUser();


                        boolean isCaptain =
                                memberUser
                                        .getId()
                                        .equals(
                                                team.getCaptain()
                                                        .getId()
                                        );


                        return new TeamMemberResponse(
                                memberUser.getId(),
                                memberUser.getUsername(),
                                memberUser.getDisplayName(),
                                isCaptain,
                                member.getJoinedAt()
                        );
                    })
                    .toList();


    return new TeamDetailsResponse(
            team.getId(),
            team.getName(),
            team.getStatus(),

            team.getCourt().getId(),
            team.getCourt().getName(),

            team.getCaptain().getId(),
            team.getCaptain().getUsername(),

            memberResponses.size(),

            team.getPasswordHash() != null,

            memberResponses
    );
}
   
    private void moveFullTeamIntoCourtFlow(
        Team completedTeam
) {

    OffsetDateTime readyTime =
            OffsetDateTime.now();


    completedTeam.setReadyAt(
            readyTime
    );


    /*
        Get every team currently associated
        with this court.
    */
    List<Team> courtTeams =
            teamRepository
                    .findByCourt_IdOrderByCreatedAtAsc(
                            completedTeam
                                    .getCourt()
                                    .getId()
                    );


    /*
        Check whether this court already
        has a game happening.
    */
    boolean gameIsActive =
            courtTeams.stream()
                    .anyMatch(team ->
                            !team.getId()
                                    .equals(
                                            completedTeam.getId()
                                    )
                            &&
                            team.getStatus()
                                    .equals("PLAYING")
                    );


    /*
        Find a complete team that is
        currently waiting for an opponent.
    */
    Team waitingTeam =
            courtTeams.stream()
                    .filter(team ->
                            !team.getId()
                                    .equals(
                                            completedTeam.getId()
                                    )
                    )
                    .filter(team ->
                            team.getStatus()
                                    .equals(
                                            "WAITING_FOR_OPPONENT"
                                    )
                    )
                    .findFirst()
                    .orElse(null);


    /*
        CASE 1:

        A game is already happening.

        This new team must wait in queue.
    */
    if (gameIsActive) {

        completedTeam.setStatus(
                "QUEUED"
        );

        teamRepository.save(
                completedTeam
        );

        cancelRemainingJoinRequests(
                completedTeam
        );

        return;
    }


    /*
        CASE 2:

        No game is happening, but another
        team is waiting.

        We now have two complete teams,
        so they start playing each other.
    */
    if (waitingTeam != null) {

    waitingTeam.setStatus(
            "PLAYING"
    );

    completedTeam.setStatus(
            "PLAYING"
    );


    teamRepository.save(
            waitingTeam
    );

    teamRepository.save(
            completedTeam
    );


    Game game =
        new Game(
                completedTeam.getCourt(),
                waitingTeam,
                completedTeam
        );

Game savedGame =
        gameRepository.save(
                game
        );


List<TeamMember> waitingTeamMembers =
        teamMemberRepository
                .findByTeam_IdOrderByJoinedAtAsc(
                        waitingTeam.getId()
                );


List<TeamMember> completedTeamMembers =
        teamMemberRepository
                .findByTeam_IdOrderByJoinedAtAsc(
                        completedTeam.getId()
                );


for (TeamMember member : waitingTeamMembers) {

    GamePlayer gamePlayer =
            new GamePlayer(
                    savedGame,
                    waitingTeam,
                    member.getUser()
            );

    gamePlayerRepository.save(
            gamePlayer
    );
}


for (TeamMember member : completedTeamMembers) {

    GamePlayer gamePlayer =
            new GamePlayer(
                    savedGame,
                    completedTeam,
                    member.getUser()
            );

    gamePlayerRepository.save(
            gamePlayer
    );
}


    cancelRemainingJoinRequests(
            completedTeam
    );


    return;
}


    /*
        CASE 3:

        No game is happening and nobody
        is waiting.

        This is the first full team.
    */
    completedTeam.setStatus(
            "WAITING_FOR_OPPONENT"
    );


    teamRepository.save(
            completedTeam
    );


    cancelRemainingJoinRequests(
            completedTeam
    );
}
      
    private void cancelRemainingJoinRequests(
        Team team
) {

    List<TeamJoinRequest> pendingRequests =
            teamJoinRequestRepository
                    .findByTeam_IdAndStatusOrderByRequestedAtAsc(
                            team.getId(),
                            "PENDING"
                    );


    OffsetDateTime respondedAt =
            OffsetDateTime.now();


    for (
            TeamJoinRequest request :
            pendingRequests
    ) {

        request.setStatus(
                "CANCELLED"
        );

        request.setRespondedAt(
                respondedAt
        );
    }


    teamJoinRequestRepository.saveAll(
            pendingRequests
    );
}

    private TeamResponse toResponse(Team team) {

        int memberCount = Math.toIntExact(
                teamMemberRepository.countByTeam_Id(
                        team.getId()
                )
        );

        return new TeamResponse(
                team.getId(),
                team.getName(),
                team.getStatus(),
                team.getCourt().getId(),
                team.getCourt().getName(),
                team.getCaptain().getId(),
                team.getCaptain().getUsername(),
                memberCount,
                team.getPasswordHash() != null
        );
    }

    private TeamJoinRequestResponse toJoinRequestResponse(
        TeamJoinRequest request
) {

    return new TeamJoinRequestResponse(
            request.getId(),

            request.getTeam().getId(),
            request.getTeam().getName(),

            request.getUser().getId(),
            request.getUser().getUsername(),
            request.getUser().getDisplayName(),

            request.getStatus(),

            request.getRequestedAt()
    );
}
}