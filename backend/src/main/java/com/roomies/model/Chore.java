package com.roomies.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "chores")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Chore {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "household_id", nullable = false)
    private Household household;

    @Column(nullable = false)
    private String name;

    @Builder.Default
    private boolean active = true;
}
