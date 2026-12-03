package com.whogotnext.backend.team;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateTeamRequest(

        @NotBlank
        @Size(min = 2, max = 50)
        String name,

        @Size(max = 72)
        String password
) {
}