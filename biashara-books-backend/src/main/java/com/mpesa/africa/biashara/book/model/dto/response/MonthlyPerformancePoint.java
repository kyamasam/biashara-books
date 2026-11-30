package com.mpesa.africa.biashara.book.model.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MonthlyPerformancePoint {
    /** Month in yyyy-MM format. */
    private String month;
    private BigDecimal sales;
    private BigDecimal expenses;
    private BigDecimal profit;
    /** Successful transaction volume (cash weighted at 25%, as in the score). */
    private BigDecimal transactions;
    /** Score (0–100) computed on that month's activity alone. */
    private BigDecimal score;
}
