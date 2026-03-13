package com.roomies.repository;

import com.roomies.model.GroceryItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface GroceryItemRepository extends JpaRepository<GroceryItem, Long> {
    List<GroceryItem> findByHouseholdIdOrderByCreatedAtDesc(Long householdId);
    List<GroceryItem> findByHouseholdIdAndStatus(Long householdId, GroceryItem.Status status);
}
