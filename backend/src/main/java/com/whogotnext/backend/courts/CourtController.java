package com.whogotnext.backend.courts;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/courts")
public class CourtController {

    private final CourtRepository courtRepository;

    public CourtController(CourtRepository courtRepository) {
        this.courtRepository = courtRepository;
    }

    @GetMapping
    public List<CourtResponse> getAllCourts() {

        return courtRepository
                .findAllByOrderByNameAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @GetMapping("/{slug}")
    public CourtResponse getCourt(
            @PathVariable String slug
    ) {

        Court court = courtRepository
                .findBySlug(slug)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Court not found."
                        )
                );

        return toResponse(court);
    }

    private CourtResponse toResponse(Court court) {

        return new CourtResponse(
                court.getId(),
                court.getName(),
                court.getLocation(),
                court.getSlug()
        );
    }
}