package com.whogotnext.backend.game;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;


public interface GameEndConfirmationRepository
        extends JpaRepository<GameEndConfirmation, UUID> {

    Optional<GameEndConfirmation>
    findByGame_IdAndCaptain_Id(
            UUID gameId,
            UUID captainId
    );

    List<GameEndConfirmation>
    findByGame_IdOrderByConfirmedAtAsc(
            UUID gameId
    );

    long countByGame_Id(
            UUID gameId
    );
}