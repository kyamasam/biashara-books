package com.mpesa.africa.biashara.book.model.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LendingProductStatusRequest {
    @NotNull(message = "isActive is required")
    private Boolean isActive;
}
