package com.roomies.repository;

import com.roomies.model.ChoreAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ChoreAssignmentRepository extends JpaRepository<ChoreAssignment, Long> {
    List<ChoreAssignment> findByHouseholdIdAndWeekNumber(Long householdId, int weekNumber);
    Optional<ChoreAssignment> findByHouseholdIdAndChoreIdAndWeekNumber(Long householdId, Long choreId, int weekNumber);
    List<ChoreAssignment> findByHouseholdIdAndAssignedToId(Long householdId, Long userId);
}
