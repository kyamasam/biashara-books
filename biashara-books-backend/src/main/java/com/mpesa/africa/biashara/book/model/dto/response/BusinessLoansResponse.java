package com.mpesa.africa.biashara.book.model.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BusinessLoansResponse {
    private List<ExistingLoanResponse> loans;
    private BigDecimal totalBalance;
    private BigDecimal totalMonthlyRepayment;
}
