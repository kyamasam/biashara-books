package com.mpesa.africa.biashara.book.model.dto.response;

import com.mpesa.africa.biashara.book.model.enums.ExpensePaymentMethod;
import com.mpesa.africa.biashara.book.model.enums.ExpenseStatus;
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
public class LenderExpenseResponse {
    private UUID id;
    private String expenseType;
    private String otherName;
    private BigDecimal amount;
    private ExpensePaymentMethod paymentMethod;
    private ExpenseStatus status;
    private LocalDateTime createdAt;
}
