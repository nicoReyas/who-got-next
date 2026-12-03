package com.whogotnext.backend.auth;

import java.util.UUID;

public record CurrentUserResponse(
        UUID id,
        String username,
        String displayName,
        String email
) {
}