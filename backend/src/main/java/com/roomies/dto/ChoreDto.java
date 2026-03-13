package com.roomies.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class ChoreDto {

    @Getter @Setter
    public static class CreateRequest {
        @NotBlank private String name;
    }

    @Getter @Setter @AllArgsConstructor @NoArgsConstructor @Builder
    public static class Response {
        private Long id;
        private String name;
        private boolean active;
    }

    @Getter @Setter @AllArgsConstructor @NoArgsConstructor @Builder
    public static class WeeklyAssignment {
        private int weekNumber;
        private LocalDate weekStartDate;
        private Long assignedToUserId;
        private String assignedToName;
        private List<ChoreStatus> chores;
    }

    @Getter @Setter @AllArgsConstructor @NoArgsConstructor @Builder
    public static class ChoreStatus {
        private Long choreId;
        private String choreName;
        private boolean completed;
        private LocalDateTime completedAt;
    }

    @Getter @Setter @AllArgsConstructor @NoArgsConstructor @Builder
    public static class RotationSchedule {
        private int currentWeek;
        private List<RotationEntry> schedule;
    }

    @Getter @Setter @AllArgsConstructor @NoArgsConstructor @Builder
    public static class RotationEntry {
        private int position;
        private Long userId;
        private String name;
        private String label; // "This week", "Next week", etc.
    }
}
