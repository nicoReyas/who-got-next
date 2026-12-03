package com.whogotnext.backend.team;

import jakarta.validation.constraints.Size;

public record JoinTeamRequest(

        @Size(max = 72)
        String password

) {
}