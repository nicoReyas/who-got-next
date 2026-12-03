package com.whogotnext.backend.courts;

import java.util.UUID;

public record CourtResponse(
        UUID id,
        String name,
        String location,
        String slug
) {
}