package com.mpesa.africa.biashara.book.model.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.mpesa.africa.biashara.book.model.enums.UserType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.relational.core.mapping.Table;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table("users")
public class User {
    @Id
    private UUID id;
    private String username;
    private String email;
    @JsonIgnore
    private String passwordHash;
    private String phoneCode;
    private String phoneNumber;
    @JsonIgnore
    private String pinHash;
    private UUID currentBusinessId;
    @Builder.Default
    private UserType userType = UserType.MERCHANT;
    private UUID financialInstitutionId;

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;
}
