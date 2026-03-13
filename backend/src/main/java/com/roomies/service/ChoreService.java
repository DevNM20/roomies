package com.roomies.service;

import com.roomies.dto.ChoreDto;
import com.roomies.model.*;
import com.roomies.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ChoreService {

    private final ChoreRepository choreRepository;
    private final ChoreAssignmentRepository assignmentRepository;
    private final HouseholdMemberRepository memberRepository;
    private final HouseholdService householdService;

    private static final LocalDate EPOCH = LocalDate.of(2025, 1, 6); // Monday

    public int getCurrentWeekNumber() {
        return (int) ChronoUnit.WEEKS.between(EPOCH, LocalDate.now());
    }

    public LocalDate getWeekStartDate(int weekNumber) {
        return EPOCH.plusWeeks(weekNumber);
    }

    /**
     * Get the ordered list of members for chore rotation.
     * Uses the dice-roll memberOrder if set, otherwise alphabetical.
     */
    public List<User> getOrderedMembers(Household household) {
        List<HouseholdMember> members = memberRepository.findByHouseholdId(household.getId());

        if (household.getMemberOrder() != null && !household.getMemberOrder().isBlank()) {
            List<Long> order = Arrays.stream(household.getMemberOrder().split(","))
                    .map(Long::parseLong)
                    .collect(Collectors.toList());

            return order.stream()
                    .map(userId -> members.stream()
                            .filter(m -> m.getUser().getId().equals(userId))
                            .findFirst()
                            .map(HouseholdMember::getUser)
                            .orElse(null))
                    .filter(u -> u != null)
                    .collect(Collectors.toList());
        }

        // Fallback: alphabetical
        return members.stream()
                .map(HouseholdMember::getUser)
                .sorted((a, b) -> a.getName().compareToIgnoreCase(b.getName()))
                .collect(Collectors.toList());
    }

    public ChoreDto.WeeklyAssignment getCurrentAssignment(Long householdId, User user) {
        Household household = householdService.getHouseholdIfMember(householdId, user);
        List<User> ordered = getOrderedMembers(household);
        if (ordered.isEmpty()) throw new RuntimeException("No members in household");

        int week = getCurrentWeekNumber();
        int createdWeek = (int) ChronoUnit.WEEKS.between(EPOCH, household.getCreatedAt().toLocalDate());
        int weeksSinceCreation = Math.max(0, week - createdWeek);
        int idx = weeksSinceCreation % ordered.size();
        User assigned = ordered.get(idx);

        List<Chore> activeChores = choreRepository.findByHouseholdIdAndActiveTrue(householdId);
        List<ChoreAssignment> existing = assignmentRepository
                .findByHouseholdIdAndWeekNumber(householdId, week);

        List<ChoreDto.ChoreStatus> statuses = activeChores.stream().map(chore -> {
            ChoreAssignment assignment = existing.stream()
                    .filter(a -> a.getChore().getId().equals(chore.getId()))
                    .findFirst().orElse(null);
            return ChoreDto.ChoreStatus.builder()
                    .choreId(chore.getId())
                    .choreName(chore.getName())
                    .completed(assignment != null && assignment.isCompleted())
                    .completedAt(assignment != null ? assignment.getCompletedAt() : null)
                    .build();
        }).collect(Collectors.toList());

        return ChoreDto.WeeklyAssignment.builder()
                .weekNumber(week)
                .weekStartDate(getWeekStartDate(week))
                .assignedToUserId(assigned.getId())
                .assignedToName(assigned.getName())
                .chores(statuses)
                .build();
    }

    @Transactional
    public ChoreDto.ChoreStatus toggleChoreCompletion(Long householdId, Long choreId, User user) {
        Household household = householdService.getHouseholdIfMember(householdId, user);
        Chore chore = choreRepository.findById(choreId)
                .orElseThrow(() -> new RuntimeException("Chore not found"));

        int week = getCurrentWeekNumber();

        var existing = assignmentRepository
                .findByHouseholdIdAndChoreIdAndWeekNumber(householdId, choreId, week);

        if (existing.isPresent() && existing.get().isCompleted()) {
            // Un-complete
            assignmentRepository.delete(existing.get());
            return ChoreDto.ChoreStatus.builder()
                    .choreId(choreId)
                    .choreName(chore.getName())
                    .completed(false)
                    .completedAt(null)
                    .build();
        } else {
            // Complete
            List<User> ordered = getOrderedMembers(household);
            int idx = week % ordered.size();
            User assigned = ordered.get(idx);

            ChoreAssignment assignment = existing.orElse(
                    ChoreAssignment.builder()
                            .household(household)
                            .assignedTo(assigned)
                            .chore(chore)
                            .weekNumber(week)
                            .weekStartDate(getWeekStartDate(week))
                            .build()
            );
            assignment.setCompletedAt(java.time.LocalDateTime.now());
            assignmentRepository.save(assignment);

            return ChoreDto.ChoreStatus.builder()
                    .choreId(choreId)
                    .choreName(chore.getName())
                    .completed(true)
                    .completedAt(assignment.getCompletedAt())
                    .build();
        }
    }

    @Transactional
    public ChoreDto.Response addChore(Long householdId, ChoreDto.CreateRequest request, User user) {
        Household household = householdService.getHouseholdIfMember(householdId, user);
        Chore chore = Chore.builder()
                .household(household)
                .name(request.getName())
                .active(true)
                .build();
        chore = choreRepository.save(chore);
        return ChoreDto.Response.builder()
                .id(chore.getId())
                .name(chore.getName())
                .active(chore.isActive())
                .build();
    }

    @Transactional
    public void deleteChore(Long householdId, Long choreId, User user) {
        householdService.getHouseholdIfMember(householdId, user);
        Chore chore = choreRepository.findById(choreId)
                .orElseThrow(() -> new RuntimeException("Chore not found"));
        choreRepository.delete(chore);
    }

    public List<ChoreDto.Response> getChores(Long householdId, User user) {
        householdService.getHouseholdIfMember(householdId, user);
        return choreRepository.findByHouseholdId(householdId).stream()
                .map(c -> ChoreDto.Response.builder()
                        .id(c.getId())
                        .name(c.getName())
                        .active(c.isActive())
                        .build())
                .collect(Collectors.toList());
    }

    public ChoreDto.RotationSchedule getRotationSchedule(Long householdId, User user) {
        Household household = householdService.getHouseholdIfMember(householdId, user);
        List<User> ordered = getOrderedMembers(household);
        int week = getCurrentWeekNumber();
        int createdWeek = (int) ChronoUnit.WEEKS.between(EPOCH, household.getCreatedAt().toLocalDate());
        int weeksSinceCreation = Math.max(0, week - createdWeek);
        int currentIdx = weeksSinceCreation % ordered.size();

        List<ChoreDto.RotationEntry> entries = new java.util.ArrayList<>();
        for (int i = 0; i < ordered.size(); i++) {
            User m = ordered.get(i);
            int weeksAway = i >= currentIdx ? i - currentIdx : ordered.size() - currentIdx + i;
            String label = weeksAway == 0 ? "This week" : weeksAway == 1 ? "Next week" : "In " + weeksAway + " weeks";

            entries.add(ChoreDto.RotationEntry.builder()
                    .position(i)
                    .userId(m.getId())
                    .name(m.getName())
                    .label(label)
                    .build());
        }

        return ChoreDto.RotationSchedule.builder()
                .currentWeek(week)
                .schedule(entries)
                .build();
    }
}
