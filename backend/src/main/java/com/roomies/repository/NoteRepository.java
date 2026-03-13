package com.roomies.repository;

import com.roomies.model.Note;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.time.LocalDateTime;
import java.util.List;

public interface NoteRepository extends JpaRepository<Note, Long> {
    @Query("SELECT n FROM Note n WHERE n.household.id = :householdId " +
           "AND (n.expiresAt IS NULL OR n.expiresAt > :now) " +
           "ORDER BY n.pinned DESC, n.createdAt DESC")
    List<Note> findActiveByHouseholdId(Long householdId, LocalDateTime now);

    List<Note> findByHouseholdIdOrderByCreatedAtDesc(Long householdId);
}
