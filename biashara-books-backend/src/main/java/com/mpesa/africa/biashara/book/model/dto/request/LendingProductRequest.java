package com.mpesa.africa.biashara.book.model.dto.request;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LendingProductRequest {
    @NotBlank(message = "Product name is required")
    @Size(max = 100, message = "Product name is too long")
    private String name;

    private String description;

    @NotNull(message = "Interest rate is required")
    @DecimalMin(value = "0", message = "Interest rate cannot be negative")
    @DecimalMax(value = "100", message = "Interest rate cannot exceed 100%")
    private BigDecimal interestRate;

    @NotNull(message = "Minimum amount is required")
    @DecimalMin(value = "1", message = "Minimum amount must be at least KES 1")
    private BigDecimal minAmount;

    @NotNull(message = "Maximum amount is required")
    @DecimalMin(value = "1", message = "Maximum amount must be at least KES 1")
    private BigDecimal maxAmount;

    @NotNull(message = "Minimum tenor is required")
    @Min(value = 1, message = "Minimum tenor must be at least 1 month")
    private Integer minTenorMonths;

    @NotNull(message = "Maximum tenor is required")
    @Min(value = 1, message = "Maximum tenor must be at least 1 month")
    private Integer maxTenorMonths;

    @DecimalMin(value = "0", message = "Minimum health score cannot be negative")
    @DecimalMax(value = "100", message = "Minimum health score cannot exceed 100")
    private BigDecimal minHealthScore;

    private Boolean isActive;
}
