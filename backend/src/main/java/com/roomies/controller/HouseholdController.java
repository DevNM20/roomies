package com.roomies.controller;

import com.roomies.dto.HouseholdDto;
import com.roomies.model.User;
import com.roomies.service.HouseholdService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/households")
@RequiredArgsConstructor
public class HouseholdController {

    private final HouseholdService householdService;

    @PostMapping
    public ResponseEntity<HouseholdDto.Response> create(
            @Valid @RequestBody HouseholdDto.CreateRequest request,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(householdService.createHousehold(request, user));
    }

    @PostMapping("/join")
    public ResponseEntity<HouseholdDto.Response> join(
            @Valid @RequestBody HouseholdDto.JoinRequest request,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(householdService.joinHousehold(request.getInviteCode(), user));
    }

    @GetMapping
    public ResponseEntity<List<HouseholdDto.Response>> myHouseholds(
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(householdService.getUserHouseholds(user));
    }

    @GetMapping("/{id}")
    public ResponseEntity<HouseholdDto.Response> getHousehold(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(householdService.getHousehold(id, user));
    }

    @GetMapping("/{id}/members")
    public ResponseEntity<List<HouseholdDto.MemberResponse>> getMembers(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(householdService.getHousehold(id, user).getMembers());
    }

    @DeleteMapping("/{id}/members/{userId}")
    public ResponseEntity<Void> removeMember(
            @PathVariable Long id,
            @PathVariable Long userId,
            @AuthenticationPrincipal User user) {
        householdService.removeMember(id, userId, user);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/member-order")
    public ResponseEntity<HouseholdDto.Response> setMemberOrder(
            @PathVariable Long id,
            @RequestBody List<Long> order,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(householdService.setMemberOrder(id, order, user));
    }
}
