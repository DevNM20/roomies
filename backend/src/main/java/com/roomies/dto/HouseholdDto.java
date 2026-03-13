package com.roomies.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

public class HouseholdDto {

    @Getter @Setter
    public static class CreateRequest {
        @NotBlank private String name;
        private List<Long> memberOrder; // user IDs in dice-roll order
    }

    @Getter @Setter
    public static class JoinRequest {
        @NotBlank private String inviteCode;
    }

    @Getter @Setter @AllArgsConstructor @NoArgsConstructor @Builder
    public static class Response {
        private Long id;
        private String name;
        private String inviteCode;
        private Long createdById;
        private List<MemberResponse> members;
        private List<Long> memberOrder;
        private LocalDateTime createdAt;
    }

    @Getter @Setter @AllArgsConstructor @NoArgsConstructor @Builder
    public static class MemberResponse {
        private Long userId;
        private String name;
        private String email;
        private String role;
        private String profileImageUrl;
        private LocalDateTime joinedAt;
    }
}
