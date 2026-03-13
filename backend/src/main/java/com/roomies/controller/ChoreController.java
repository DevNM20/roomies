package com.roomies.controller;

import com.roomies.dto.ChoreDto;
import com.roomies.model.User;
import com.roomies.service.ChoreService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/households/{householdId}/chores")
@RequiredArgsConstructor
public class ChoreController {

    private final ChoreService choreService;

    @GetMapping
    public ResponseEntity<List<ChoreDto.Response>> getChores(
            @PathVariable Long householdId,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(choreService.getChores(householdId, user));
    }

    @GetMapping("/current")
    public ResponseEntity<ChoreDto.WeeklyAssignment> getCurrentAssignment(
            @PathVariable Long householdId,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(choreService.getCurrentAssignment(householdId, user));
    }

    @GetMapping("/rotation")
    public ResponseEntity<ChoreDto.RotationSchedule> getRotation(
            @PathVariable Long householdId,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(choreService.getRotationSchedule(householdId, user));
    }

    @PostMapping
    public ResponseEntity<ChoreDto.Response> addChore(
            @PathVariable Long householdId,
            @Valid @RequestBody ChoreDto.CreateRequest request,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(choreService.addChore(householdId, request, user));
    }

    @PatchMapping("/{choreId}/toggle")
    public ResponseEntity<ChoreDto.ChoreStatus> toggleComplete(
            @PathVariable Long householdId,
            @PathVariable Long choreId,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(choreService.toggleChoreCompletion(householdId, choreId, user));
    }

    @DeleteMapping("/{choreId}")
    public ResponseEntity<Void> deleteChore(
            @PathVariable Long householdId,
            @PathVariable Long choreId,
            @AuthenticationPrincipal User user) {
        choreService.deleteChore(householdId, choreId, user);
        return ResponseEntity.noContent().build();
    }
}
