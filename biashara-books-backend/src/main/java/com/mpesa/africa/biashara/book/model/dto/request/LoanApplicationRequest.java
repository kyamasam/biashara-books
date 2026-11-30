package com.mpesa.africa.biashara.book.model.dto.request;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LoanApplicationRequest {
    @NotNull(message = "Lending product is required")
    private UUID lendingProductId;

    @NotNull(message = "Amount is required")
    @Positive(message = "Amount must be positive")
    private BigDecimal amount;

    @NotNull(message = "Tenor is required")
    @Positive(message = "Tenor must be positive")
    private Integer tenorMonths;

    @Size(max = 255, message = "Purpose must not exceed 255 characters")
    private String purpose;

    @NotNull(message = "Consent is required")
    @AssertTrue(message = "You must consent to share your business records with the lender")
    private Boolean consentGiven;
}
