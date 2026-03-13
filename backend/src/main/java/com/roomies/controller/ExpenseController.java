package com.roomies.controller;

import com.roomies.dto.ExpenseDto;
import com.roomies.model.User;
import com.roomies.service.ExpenseService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/households/{householdId}/expenses")
@RequiredArgsConstructor
public class ExpenseController {

    private final ExpenseService expenseService;

    @GetMapping("/balances")
    public ResponseEntity<ExpenseDto.BalanceSummary> getBalances(
            @PathVariable Long householdId,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(expenseService.getBalances(householdId, user));
    }

    @PostMapping("/settle/{otherUserId}")
    public ResponseEntity<Void> settle(
            @PathVariable Long householdId,
            @PathVariable Long otherUserId,
            @AuthenticationPrincipal User user) {
        expenseService.settleWith(householdId, otherUserId, user);
        return ResponseEntity.noContent().build();
    }
}
