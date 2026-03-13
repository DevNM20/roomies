package com.roomies.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "chore_assignments")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ChoreAssignment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "household_id", nullable = false)
    private Household household;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_to", nullable = false)
    private User assignedTo;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "chore_id", nullable = false)
    private Chore chore;

    @Column(nullable = false)
    private int weekNumber;

    @Column(nullable = false)
    private LocalDate weekStartDate;

    private LocalDateTime completedAt;

    public boolean isCompleted() {
        return completedAt != null;
    }
}
