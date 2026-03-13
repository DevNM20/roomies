package com.roomies.repository;

import com.roomies.model.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {
    List<Expense> findByHouseholdIdAndSettledFalse(Long householdId);
    List<Expense> findByHouseholdIdOrderByCreatedAtDesc(Long householdId);
    List<Expense> findByHouseholdIdAndPaidByIdAndOwedByIdAndSettledFalse(
            Long householdId, Long paidById, Long owedById);
}
