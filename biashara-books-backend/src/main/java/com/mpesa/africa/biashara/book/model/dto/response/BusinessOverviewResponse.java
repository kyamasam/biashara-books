package com.mpesa.africa.biashara.book.model.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BusinessOverviewResponse {
    private UUID businessId;
    private String businessName;
    private String industry;
    private String shortCode;
    private String ownerName;
    private String ownerPhone;
    private LocalDateTime memberSince;
    /** Score, loan limit and totals over the overview period. */
    private BusinessScoreResponse score;
    private BigDecimal profit;
    private BigDecimal existingDebt;
    private BigDecimal monthlyRepayments;
}
