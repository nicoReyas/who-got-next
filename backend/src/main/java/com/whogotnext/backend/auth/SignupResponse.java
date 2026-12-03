package com.whogotnext.backend.auth;

import java.util.UUID;

public record SignupResponse(
        UUID id,
        String username,
        String displayName,
        String email
) {
}