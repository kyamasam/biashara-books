package com.mpesa.africa.biashara.book.model.dto.response;

import com.mpesa.africa.biashara.book.model.enums.LoanApplicationStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

/** A loan application enriched with business, applicant, product and lender names. */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LoanApplicationResponse {
    private UUID id;
    private UUID businessId;
    private String businessName;
    private UUID applicantUserId;
    private String applicantName;
    private String applicantPhone;
    private UUID financialInstitutionId;
    private String institutionName;
    private String institutionLogoUrl;
    private UUID lendingProductId;
    private String productName;
    private BigDecimal productInterestRate;
    private BigDecimal amount;
    private Integer tenorMonths;
    private String purpose;
    private LoanApplicationStatus status;
    private Boolean consentGiven;
    private LocalDateTime consentGivenAt;
    private BigDecimal scoreAtApplication;
    private BigDecimal loanLimitAtApplication;
    private String lenderNotes;
    private String decisionReason;
    private BigDecimal offerAmount;
    private Integer offerTenorMonths;
    private BigDecimal offerInterestRate;
    private LocalDateTime decidedAt;
    private UUID systemLoanId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
