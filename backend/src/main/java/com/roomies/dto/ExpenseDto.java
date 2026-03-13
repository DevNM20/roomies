package com.roomies.dto;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class ExpenseDto {

    @Getter @Setter @AllArgsConstructor @NoArgsConstructor @Builder
    public static class Response {
        private Long id;
        private Long paidByUserId;
        private String paidByName;
        private Long owedByUserId;
        private String owedByName;
        private BigDecimal amount;
        private String description;
        private boolean settled;
        private LocalDateTime createdAt;
    }

    @Getter @Setter @AllArgsConstructor @NoArgsConstructor @Builder
    public static class BalanceSummary {
        private List<UserBalance> balances;
        private List<Response> unsettled;
    }

    @Getter @Setter @AllArgsConstructor @NoArgsConstructor @Builder
    public static class UserBalance {
        private Long userId;
        private String name;
        private BigDecimal netBalance; // positive = owed money, negative = owes money
    }
}
