package com.mpesa.africa.biashara.book.model.entity;

import com.mpesa.africa.biashara.book.model.enums.LoanApplicationStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.relational.core.mapping.Table;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table("loan_applications")
public class LoanApplication {
    @Id
    private UUID id;
    private UUID businessId;
    private UUID applicantUserId;
    private UUID financialInstitutionId;
    private UUID lendingProductId;
    private BigDecimal amount;
    private Integer tenorMonths;
    private String purpose;

    @Builder.Default
    private LoanApplicationStatus status = LoanApplicationStatus.PENDING;

    private Boolean consentGiven;
    private LocalDateTime consentGivenAt;
    private BigDecimal scoreAtApplication;
    private BigDecimal loanLimitAtApplication;
    private String lenderNotes;
    private String decisionReason;
    private BigDecimal offerAmount;
    private Integer offerTenorMonths;
    private BigDecimal offerInterestRate;
    private UUID decidedByUserId;
    private LocalDateTime decidedAt;
    private UUID systemLoanId;

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;
}
