package com.mpesa.africa.biashara.book.model.dto.response;

import com.mpesa.africa.biashara.book.model.enums.InstitutionType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExistingLoanResponse {
    private UUID id;
    /** SYSTEM (taken through Biashara Books) or OTHER (declared by the merchant). */
    private String source;
    private String institutionName;
    private InstitutionType institutionType;
    private String institutionLogoUrl;
    private BigDecimal loanBalance;
    private BigDecimal monthlyRepaymentAmount;
    private LocalDate endDate;
}
