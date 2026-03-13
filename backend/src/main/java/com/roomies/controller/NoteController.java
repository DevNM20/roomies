package com.roomies.controller;

import com.roomies.dto.NoteDto;
import com.roomies.model.User;
import com.roomies.service.NoteService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/households/{householdId}/notes")
@RequiredArgsConstructor
public class NoteController {

    private final NoteService noteService;

    @GetMapping
    public ResponseEntity<List<NoteDto.Response>> getNotes(
            @PathVariable Long householdId,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(noteService.getActiveNotes(householdId, user));
    }

    @PostMapping
    public ResponseEntity<NoteDto.Response> createNote(
            @PathVariable Long householdId,
            @Valid @RequestBody NoteDto.CreateRequest request,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(noteService.createNote(householdId, request, user));
    }

    @PatchMapping("/{noteId}/pin")
    public ResponseEntity<NoteDto.Response> togglePin(
            @PathVariable Long householdId,
            @PathVariable Long noteId,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(noteService.togglePin(householdId, noteId, user));
    }

    @PostMapping("/{noteId}/react")
    public ResponseEntity<NoteDto.Response> react(
            @PathVariable Long householdId,
            @PathVariable Long noteId,
            @Valid @RequestBody NoteDto.ReactRequest request,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(noteService.react(householdId, noteId, request, user));
    }

    @DeleteMapping("/{noteId}")
    public ResponseEntity<Void> deleteNote(
            @PathVariable Long householdId,
            @PathVariable Long noteId,
            @AuthenticationPrincipal User user) {
        noteService.deleteNote(householdId, noteId, user);
        return ResponseEntity.noContent().build();
    }
}
