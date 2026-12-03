package com.whogotnext.backend.game;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;


public interface GamePlayerRepository
        extends JpaRepository<GamePlayer, UUID> {

    List<GamePlayer> findByGame_IdOrderByIdAsc(
            UUID gameId
    );

    boolean existsByGame_IdAndUser_Id(
            UUID gameId,
            UUID userId
    );
}