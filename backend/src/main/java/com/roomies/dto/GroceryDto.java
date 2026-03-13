package com.roomies.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class GroceryDto {

    @Getter @Setter
    public static class CreateRequest {
        @NotBlank private String name;
        private int quantity = 1;
        private String category = "Other";
        private String splitType = "EVEN";
    }

    @Getter @Setter
    public static class PurchaseRequest {
        @NotNull @DecimalMin("0.01") private BigDecimal price;
    }

    @Getter @Setter @AllArgsConstructor @NoArgsConstructor @Builder
    public static class Response {
        private Long id;
        private String name;
        private int quantity;
        private String category;
        private String splitType;
        private String status;
        private Long addedByUserId;
        private String addedByName;
        private Long claimedByUserId;
        private String claimedByName;
        private Long purchasedByUserId;
        private String purchasedByName;
        private BigDecimal pricePaid;
        private LocalDateTime createdAt;
    }
}
