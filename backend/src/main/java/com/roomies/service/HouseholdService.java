package com.roomies.service;

import com.roomies.dto.HouseholdDto;
import com.roomies.model.*;
import com.roomies.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class HouseholdService {

    private final HouseholdRepository householdRepository;
    private final HouseholdMemberRepository memberRepository;
    private final ChoreRepository choreRepository;
    private final UserRepository userRepository;
    private static final SecureRandom random = new SecureRandom();

    @Transactional
    public HouseholdDto.Response createHousehold(HouseholdDto.CreateRequest request, User creator) {
        String inviteCode = generateInviteCode();

        Household household = Household.builder()
                .name(request.getName())
                .inviteCode(inviteCode)
                .createdBy(creator)
                .build();

        // Store member order from dice roll
        if (request.getMemberOrder() != null && !request.getMemberOrder().isEmpty()) {
            household.setMemberOrder(
                request.getMemberOrder().stream()
                    .map(String::valueOf)
                    .collect(Collectors.joining(","))
            );
        }

        household = householdRepository.save(household);

        // Add creator as admin
        HouseholdMember adminMember = HouseholdMember.builder()
                .household(household)
                .user(creator)
                .role(HouseholdMember.Role.ADMIN)
                .build();
        memberRepository.save(adminMember);

        // Create default chores
        List<String> defaultChores = List.of(
                "Wash the showers",
                "Mop the bathroom floors",
                "Clean the sink & toilet"
        );
        for (String choreName : defaultChores) {
            choreRepository.save(Chore.builder()
                    .household(household)
                    .name(choreName)
                    .active(true)
                    .build());
        }

        return toResponse(household);
    }

    @Transactional
    public HouseholdDto.Response joinHousehold(String inviteCode, User user) {
        Household household = householdRepository.findByInviteCode(inviteCode)
                .orElseThrow(() -> new RuntimeException("Invalid invite code"));

        if (memberRepository.existsByHouseholdIdAndUserId(household.getId(), user.getId())) {
            throw new RuntimeException("Already a member of this household");
        }

        HouseholdMember member = HouseholdMember.builder()
                .household(household)
                .user(user)
                .role(HouseholdMember.Role.MEMBER)
                .build();
        memberRepository.save(member);

        return toResponse(household);
    }

    public HouseholdDto.Response getHousehold(Long householdId, User user) {
        Household household = getHouseholdIfMember(householdId, user);
        return toResponse(household);
    }

    public List<HouseholdDto.Response> getUserHouseholds(User user) {
        return memberRepository.findByUserId(user.getId()).stream()
                .map(m -> toResponse(m.getHousehold()))
                .collect(Collectors.toList());
    }

    @Transactional
    public void removeMember(Long householdId, Long userId, User admin) {
        Household household = getHouseholdIfMember(householdId, admin);
        HouseholdMember adminMember = memberRepository
                .findByHouseholdIdAndUserId(householdId, admin.getId())
                .orElseThrow();

        if (adminMember.getRole() != HouseholdMember.Role.ADMIN) {
            throw new RuntimeException("Only admins can remove members");
        }

        if (admin.getId().equals(userId)) {
            throw new RuntimeException("Cannot remove yourself");
        }

        HouseholdMember member = memberRepository
                .findByHouseholdIdAndUserId(householdId, userId)
                .orElseThrow(() -> new RuntimeException("Member not found"));

        memberRepository.delete(member);
    }

    @Transactional
    public HouseholdDto.Response setMemberOrder(Long householdId, List<Long> order, User user) {
        Household household = getHouseholdIfMember(householdId, user);
        household.setMemberOrder(
            order.stream().map(String::valueOf).collect(Collectors.joining(","))
        );
        householdRepository.save(household);
        return toResponse(household);
    }

    // ─── Helpers ───────────────────────────────────────────────

    public Household getHouseholdIfMember(Long householdId, User user) {
        Household household = householdRepository.findById(householdId)
                .orElseThrow(() -> new RuntimeException("Household not found"));

        if (!memberRepository.existsByHouseholdIdAndUserId(householdId, user.getId())) {
            throw new RuntimeException("Not a member of this household");
        }

        return household;
    }

    private HouseholdDto.Response toResponse(Household household) {
        List<HouseholdMember> members = memberRepository.findByHouseholdId(household.getId());

        List<Long> memberOrder = null;
        if (household.getMemberOrder() != null && !household.getMemberOrder().isBlank()) {
            memberOrder = Arrays.stream(household.getMemberOrder().split(","))
                    .map(Long::parseLong)
                    .collect(Collectors.toList());
        }

        return HouseholdDto.Response.builder()
                .id(household.getId())
                .name(household.getName())
                .inviteCode(household.getInviteCode())
                .createdById(household.getCreatedBy().getId())
                .memberOrder(memberOrder)
                .members(members.stream().map(m -> HouseholdDto.MemberResponse.builder()
                        .userId(m.getUser().getId())
                        .name(m.getUser().getName())
                        .email(m.getUser().getEmail())
                        .role(m.getRole().name())
                        .profileImageUrl(m.getUser().getProfileImageUrl())
                        .joinedAt(m.getJoinedAt())
                        .build()
                ).collect(Collectors.toList()))
                .createdAt(household.getCreatedAt())
                .build();
    }

    private String generateInviteCode() {
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        StringBuilder code = new StringBuilder(6);
        for (int i = 0; i < 6; i++) {
            code.append(chars.charAt(random.nextInt(chars.length())));
        }
        return code.toString();
    }
}
