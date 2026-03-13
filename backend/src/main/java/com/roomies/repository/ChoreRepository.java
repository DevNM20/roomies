package com.roomies.repository;

import com.roomies.model.Chore;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ChoreRepository extends JpaRepository<Chore, Long> {
    List<Chore> findByHouseholdIdAndActiveTrue(Long householdId);
    List<Chore> findByHouseholdId(Long householdId);
}
