package com.roomies.service;

import com.roomies.dto.GroceryDto;
import com.roomies.model.*;
import com.roomies.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class GroceryService {

    private final GroceryItemRepository groceryRepository;
    private final ExpenseRepository expenseRepository;
    private final HouseholdMemberRepository memberRepository;
    private final HouseholdService householdService;

    public List<GroceryDto.Response> getItems(Long householdId, User user) {
        householdService.getHouseholdIfMember(householdId, user);
        return groceryRepository.findByHouseholdIdOrderByCreatedAtDesc(householdId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public GroceryDto.Response addItem(Long householdId, GroceryDto.CreateRequest request, User user) {
        Household household = householdService.getHouseholdIfMember(householdId, user);

        GroceryItem item = GroceryItem.builder()
                .household(household)
                .addedBy(user)
                .name(request.getName())
                .quantity(request.getQuantity() > 0 ? request.getQuantity() : 1)
                .category(request.getCategory())
                .splitType(GroceryItem.SplitType.valueOf(
                        request.getSplitType() != null ? request.getSplitType() : "EVEN"))
                .status(GroceryItem.Status.PENDING)
                .build();

        item = groceryRepository.save(item);
        return toResponse(item);
    }

    @Transactional
    public GroceryDto.Response claimItem(Long householdId, Long itemId, User user) {
        householdService.getHouseholdIfMember(householdId, user);
        GroceryItem item = groceryRepository.findById(itemId)
                .orElseThrow(() -> new RuntimeException("Item not found"));

        item.setClaimedBy(user);
        item.setStatus(GroceryItem.Status.CLAIMED);
        groceryRepository.save(item);
        return toResponse(item);
    }

    @Transactional
    public GroceryDto.Response purchaseItem(Long householdId, Long itemId,
                                             GroceryDto.PurchaseRequest request, User user) {
        Household household = householdService.getHouseholdIfMember(householdId, user);
        GroceryItem item = groceryRepository.findById(itemId)
                .orElseThrow(() -> new RuntimeException("Item not found"));

        item.setPurchasedBy(user);
        item.setPricePaid(request.getPrice());
        item.setStatus(GroceryItem.Status.PURCHASED);
        groceryRepository.save(item);

        // Create expense splits
        List<HouseholdMember> members = memberRepository.findByHouseholdId(householdId);
        BigDecimal perPerson = request.getPrice()
                .divide(BigDecimal.valueOf(members.size()), 2, RoundingMode.HALF_UP);

        for (HouseholdMember member : members) {
            if (!member.getUser().getId().equals(user.getId())) {
                Expense expense = Expense.builder()
                        .household(household)
                        .paidBy(user)
                        .owedBy(member.getUser())
                        .amount(perPerson)
                        .groceryItem(item)
                        .description(item.getName() + " (split)")
                        .settled(false)
                        .build();
                expenseRepository.save(expense);
            }
        }

        return toResponse(item);
    }

    @Transactional
    public void deleteItem(Long householdId, Long itemId, User user) {
        householdService.getHouseholdIfMember(householdId, user);
        groceryRepository.deleteById(itemId);
    }

    private GroceryDto.Response toResponse(GroceryItem item) {
        return GroceryDto.Response.builder()
                .id(item.getId())
                .name(item.getName())
                .quantity(item.getQuantity())
                .category(item.getCategory())
                .splitType(item.getSplitType().name())
                .status(item.getStatus().name())
                .addedByUserId(item.getAddedBy().getId())
                .addedByName(item.getAddedBy().getName())
                .claimedByUserId(item.getClaimedBy() != null ? item.getClaimedBy().getId() : null)
                .claimedByName(item.getClaimedBy() != null ? item.getClaimedBy().getName() : null)
                .purchasedByUserId(item.getPurchasedBy() != null ? item.getPurchasedBy().getId() : null)
                .purchasedByName(item.getPurchasedBy() != null ? item.getPurchasedBy().getName() : null)
                .pricePaid(item.getPricePaid())
                .createdAt(item.getCreatedAt())
                .build();
    }
}
