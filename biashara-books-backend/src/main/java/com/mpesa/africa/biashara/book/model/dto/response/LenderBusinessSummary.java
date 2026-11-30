package com.mpesa.africa.biashara.book.model.dto.response;

import com.mpesa.africa.biashara.book.model.enums.LoanApplicationStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

/** A business that has applied to the lender, with its latest application and current score. */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LenderBusinessSummary {
    private UUID businessId;
    private String businessName;
    private String ownerName;
    private String ownerPhone;
    private UUID latestApplicationId;
    private LoanApplicationStatus latestStatus;
    private BigDecimal latestAmount;
    private LocalDateTime lastAppliedAt;
    private long applicationsCount;
    private BigDecimal score;
    private BigDecimal loanLimit;
}
