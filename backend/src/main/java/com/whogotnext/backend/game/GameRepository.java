package com.whogotnext.backend.game;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;


public interface GameRepository
        extends JpaRepository<Game, UUID> {

    Optional<Game>
    findFirstByCourt_IdAndStatusOrderByStartedAtDesc(
            UUID courtId,
            String status
    );


    Optional<Game>
    findFirstByCourt_IdAndStatusInOrderByStartedAtDesc(
            UUID courtId,
            List<String> statuses
    );


    List<Game>
    findByCourt_IdOrderByStartedAtDesc(
            UUID courtId
    );
}