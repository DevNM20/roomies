package com.roomies.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

public class NoteDto {

    @Getter @Setter
    public static class CreateRequest {
        @NotBlank private String type; // ANNOUNCEMENT, GUEST_ALERT, REQUEST
        @NotBlank private String title;
        private String body;
        private LocalDateTime expiresAt;
    }

    @Getter @Setter
    public static class ReactRequest {
        @NotBlank private String reactionType; // SEEN, THUMBS_UP
    }

    @Getter @Setter @AllArgsConstructor @NoArgsConstructor @Builder
    public static class Response {
        private Long id;
        private String type;
        private String title;
        private String body;
        private boolean pinned;
        private LocalDateTime expiresAt;
        private Long postedByUserId;
        private String postedByName;
        private List<ReactionResponse> reactions;
        private LocalDateTime createdAt;
    }

    @Getter @Setter @AllArgsConstructor @NoArgsConstructor @Builder
    public static class ReactionResponse {
        private Long userId;
        private String userName;
        private String reactionType;
    }
}
