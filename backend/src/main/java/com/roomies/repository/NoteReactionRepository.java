package com.roomies.repository;

import com.roomies.model.NoteReaction;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface NoteReactionRepository extends JpaRepository<NoteReaction, Long> {
    Optional<NoteReaction> findByNoteIdAndUserId(Long noteId, Long userId);
}
