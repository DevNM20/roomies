package com.roomies.controller;

import com.roomies.dto.GroceryDto;
import com.roomies.model.User;
import com.roomies.service.GroceryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/households/{householdId}/grocery")
@RequiredArgsConstructor
public class GroceryController {

    private final GroceryService groceryService;

    @GetMapping
    public ResponseEntity<List<GroceryDto.Response>> getItems(
            @PathVariable Long householdId,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(groceryService.getItems(householdId, user));
    }

    @PostMapping
    public ResponseEntity<GroceryDto.Response> addItem(
            @PathVariable Long householdId,
            @Valid @RequestBody GroceryDto.CreateRequest request,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(groceryService.addItem(householdId, request, user));
    }

    @PatchMapping("/{itemId}/claim")
    public ResponseEntity<GroceryDto.Response> claimItem(
            @PathVariable Long householdId,
            @PathVariable Long itemId,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(groceryService.claimItem(householdId, itemId, user));
    }

    @PatchMapping("/{itemId}/purchase")
    public ResponseEntity<GroceryDto.Response> purchaseItem(
            @PathVariable Long householdId,
            @PathVariable Long itemId,
            @Valid @RequestBody GroceryDto.PurchaseRequest request,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(groceryService.purchaseItem(householdId, itemId, request, user));
    }

    @DeleteMapping("/{itemId}")
    public ResponseEntity<Void> deleteItem(
            @PathVariable Long householdId,
            @PathVariable Long itemId,
            @AuthenticationPrincipal User user) {
        groceryService.deleteItem(householdId, itemId, user);
        return ResponseEntity.noContent().build();
    }
}
