package com.mpesa.africa.biashara.book.model.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApproveApplicationRequest {
    @NotNull(message = "Offer amount is required")
    @Positive(message = "Offer amount must be positive")
    private BigDecimal offerAmount;

    @NotNull(message = "Offer tenor is required")
    @Positive(message = "Offer tenor must be positive")
    private Integer offerTenorMonths;

    @NotNull(message = "Offer interest rate is required")
    @DecimalMin(value = "0", message = "Interest rate cannot be negative")
    private BigDecimal offerInterestRate;

    private String notes;
}
