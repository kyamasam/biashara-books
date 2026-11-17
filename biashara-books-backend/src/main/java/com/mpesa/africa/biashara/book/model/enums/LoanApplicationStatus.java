package com.mpesa.africa.biashara.book.model.enums;

public enum LoanApplicationStatus {
    PENDING,
    APPROVED,
    DENIED,
    MODIFICATION_REQUESTED,
    ACCEPTED,
    DECLINED,
    WITHDRAWN;

    public boolean isOpen() {
        return this == PENDING || this == MODIFICATION_REQUESTED;
    }
}
