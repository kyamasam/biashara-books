package com.mpesa.africa.biashara.book.model.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/** Row projection for month-grouped sums (date_trunc('month', ...)). */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class MonthlyAmount {
    private LocalDateTime month;
    private BigDecimal total;
}
