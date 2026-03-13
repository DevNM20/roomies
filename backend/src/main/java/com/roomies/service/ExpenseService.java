package com.roomies.service;

import com.roomies.dto.ExpenseDto;
import com.roomies.model.*;
import com.roomies.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final HouseholdMemberRepository memberRepository;
    private final HouseholdService householdService;

    public ExpenseDto.BalanceSummary getBalances(Long householdId, User user) {
        householdService.getHouseholdIfMember(householdId, user);

        List<HouseholdMember> members = memberRepository.findByHouseholdId(householdId);
        List<Expense> unsettled = expenseRepository.findByHouseholdIdAndSettledFalse(householdId);

        // Calculate net balances
        Map<Long, BigDecimal> balanceMap = new HashMap<>();
        members.forEach(m -> balanceMap.put(m.getUser().getId(), BigDecimal.ZERO));

        for (Expense e : unsettled) {
            balanceMap.merge(e.getPaidBy().getId(), e.getAmount(), BigDecimal::add);
            balanceMap.merge(e.getOwedBy().getId(), e.getAmount().negate(), BigDecimal::add);
        }

        List<ExpenseDto.UserBalance> balances = members.stream()
                .map(m -> ExpenseDto.UserBalance.builder()
                        .userId(m.getUser().getId())
                        .name(m.getUser().getName())
                        .netBalance(balanceMap.getOrDefault(m.getUser().getId(), BigDecimal.ZERO))
                        .build())
                .collect(Collectors.toList());

        List<ExpenseDto.Response> unsettledDtos = unsettled.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());

        return ExpenseDto.BalanceSummary.builder()
                .balances(balances)
                .unsettled(unsettledDtos)
                .build();
    }

    @Transactional
    public void settleWith(Long householdId, Long otherUserId, User user) {
        householdService.getHouseholdIfMember(householdId, user);

        // Settle expenses in both directions
        List<Expense> toSettle = new ArrayList<>();
        toSettle.addAll(expenseRepository
                .findByHouseholdIdAndPaidByIdAndOwedByIdAndSettledFalse(
                        householdId, user.getId(), otherUserId));
        toSettle.addAll(expenseRepository
                .findByHouseholdIdAndPaidByIdAndOwedByIdAndSettledFalse(
                        householdId, otherUserId, user.getId()));

        for (Expense expense : toSettle) {
            expense.setSettled(true);
        }
        expenseRepository.saveAll(toSettle);
    }

    public List<ExpenseDto.Response> getAllExpenses(Long householdId, User user) {
        householdService.getHouseholdIfMember(householdId, user);
        return expenseRepository.findByHouseholdIdOrderByCreatedAtDesc(householdId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    private ExpenseDto.Response toResponse(Expense e) {
        return ExpenseDto.Response.builder()
                .id(e.getId())
                .paidByUserId(e.getPaidBy().getId())
                .paidByName(e.getPaidBy().getName())
                .owedByUserId(e.getOwedBy().getId())
                .owedByName(e.getOwedBy().getName())
                .amount(e.getAmount())
                .description(e.getDescription())
                .settled(e.isSettled())
                .createdAt(e.getCreatedAt())
                .build();
    }
}
