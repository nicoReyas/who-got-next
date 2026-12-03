package com.whogotnext.backend.courts;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CourtRepository extends JpaRepository<Court, UUID> {

    Optional<Court> findBySlug(String slug);

    List<Court> findAllByOrderByNameAsc();
}