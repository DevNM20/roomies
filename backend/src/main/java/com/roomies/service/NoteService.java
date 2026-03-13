package com.roomies.service;

import com.roomies.dto.NoteDto;
import com.roomies.model.*;
import com.roomies.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NoteService {

    private final NoteRepository noteRepository;
    private final NoteReactionRepository reactionRepository;
    private final HouseholdService householdService;

    public List<NoteDto.Response> getActiveNotes(Long householdId, User user) {
        householdService.getHouseholdIfMember(householdId, user);
        return noteRepository.findActiveByHouseholdId(householdId, LocalDateTime.now())
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public NoteDto.Response createNote(Long householdId, NoteDto.CreateRequest request, User user) {
        Household household = householdService.getHouseholdIfMember(householdId, user);

        Note note = Note.builder()
                .household(household)
                .postedBy(user)
                .type(Note.NoteType.valueOf(request.getType()))
                .title(request.getTitle())
                .body(request.getBody())
                .pinned(false)
                .expiresAt(request.getExpiresAt())
                .build();

        note = noteRepository.save(note);
        return toResponse(note);
    }

    @Transactional
    public NoteDto.Response togglePin(Long householdId, Long noteId, User user) {
        householdService.getHouseholdIfMember(householdId, user);
        Note note = noteRepository.findById(noteId)
                .orElseThrow(() -> new RuntimeException("Note not found"));

        note.setPinned(!note.isPinned());
        noteRepository.save(note);
        return toResponse(note);
    }

    @Transactional
    public NoteDto.Response react(Long householdId, Long noteId,
                                   NoteDto.ReactRequest request, User user) {
        householdService.getHouseholdIfMember(householdId, user);
        Note note = noteRepository.findById(noteId)
                .orElseThrow(() -> new RuntimeException("Note not found"));

        var existing = reactionRepository.findByNoteIdAndUserId(noteId, user.getId());

        if (existing.isPresent()) {
            // Toggle off if same type, change if different
            NoteReaction reaction = existing.get();
            if (reaction.getReactionType().name().equals(request.getReactionType())) {
                reactionRepository.delete(reaction);
            } else {
                reaction.setReactionType(NoteReaction.ReactionType.valueOf(request.getReactionType()));
                reactionRepository.save(reaction);
            }
        } else {
            NoteReaction reaction = NoteReaction.builder()
                    .note(note)
                    .user(user)
                    .reactionType(NoteReaction.ReactionType.valueOf(request.getReactionType()))
                    .build();
            reactionRepository.save(reaction);
        }

        // Refresh note
        note = noteRepository.findById(noteId).orElseThrow();
        return toResponse(note);
    }

    @Transactional
    public void deleteNote(Long householdId, Long noteId, User user) {
        householdService.getHouseholdIfMember(householdId, user);
        noteRepository.deleteById(noteId);
    }

    private NoteDto.Response toResponse(Note note) {
        List<NoteDto.ReactionResponse> reactions = note.getReactions().stream()
                .map(r -> NoteDto.ReactionResponse.builder()
                        .userId(r.getUser().getId())
                        .userName(r.getUser().getName())
                        .reactionType(r.getReactionType().name())
                        .build())
                .collect(Collectors.toList());

        return NoteDto.Response.builder()
                .id(note.getId())
                .type(note.getType().name())
                .title(note.getTitle())
                .body(note.getBody())
                .pinned(note.isPinned())
                .expiresAt(note.getExpiresAt())
                .postedByUserId(note.getPostedBy().getId())
                .postedByName(note.getPostedBy().getName())
                .reactions(reactions)
                .createdAt(note.getCreatedAt())
                .build();
    }
}
