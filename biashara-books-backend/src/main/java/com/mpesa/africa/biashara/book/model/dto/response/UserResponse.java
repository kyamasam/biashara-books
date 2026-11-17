package com.mpesa.africa.biashara.book.model.dto.response;

import com.mpesa.africa.biashara.book.model.entity.Business;
import com.mpesa.africa.biashara.book.model.entity.FinancialInstitution;
import com.mpesa.africa.biashara.book.model.enums.UserType;
import com.mpesa.africa.biashara.book.model.entity.User;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {
    private UUID id;
    private String username;
    private String email;
    private String phoneCode;
    private String phoneNumber;
    private UUID currentBusinessId;
    private Business currentBusiness;
    private UserType userType;
    private UUID financialInstitutionId;
    private FinancialInstitution financialInstitution;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static UserResponse from(User user, Business currentBusiness, FinancialInstitution financialInstitution) {
        return UserResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .phoneCode(user.getPhoneCode())
                .phoneNumber(user.getPhoneNumber())
                .currentBusinessId(user.getCurrentBusinessId())
                .currentBusiness(currentBusiness)
                .userType(user.getUserType())
                .financialInstitutionId(user.getFinancialInstitutionId())
                .financialInstitution(financialInstitution)
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .build();
    }
}
