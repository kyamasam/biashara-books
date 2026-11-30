package com.mpesa.africa.biashara.book.controller;

import com.mpesa.africa.biashara.book.model.dto.request.LoanApplicationRequest;
import com.mpesa.africa.biashara.book.model.dto.response.ApiResponse;
import com.mpesa.africa.biashara.book.model.dto.response.LendingProductResponse;
import com.mpesa.africa.biashara.book.model.dto.response.LoanApplicationResponse;
import com.mpesa.africa.biashara.book.service.LoanApplicationService;
import com.mpesa.africa.biashara.book.util.SecurityUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Mono;

import java.util.List;
import java.util.UUID;

/** Merchant-facing lending: browse lending products and manage the business's loan applications. */
@RestController
@RequiredArgsConstructor
@Tag(name = "lending", description = "Merchant lending products and loan applications")
public class LendingController {

    private final LoanApplicationService loanApplicationService;

    @GetMapping("/api/lending-products")
    @Operation(summary = "List active lending products", description = "Active products from all lenders, cheapest first.")
    public Mono<ApiResponse<List<LendingProductResponse>>> listProducts() {
        return loanApplicationService.listActiveProducts()
                .map(products -> ApiResponse.success(products, "Lending products retrieved successfully"));
    }

    @PostMapping("/api/loan-applications")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Apply for a loan",
            description = "Applies to a lending product for the current business. Consent to share the business's "
                    + "records with the lender is required; the current score and loan limit are snapshotted.")
    public Mono<ApiResponse<LoanApplicationResponse>> apply(@Valid @RequestBody LoanApplicationRequest request) {
        return SecurityUtils.currentUserId()
                .flatMap(userId -> loanApplicationService.apply(userId, request))
                .map(app -> ApiResponse.success(app, "Loan application submitted successfully"));
    }

    @GetMapping("/api/loan-applications")
    @Operation(summary = "List my loan applications", description = "Applications made by the current business, newest first.")
    public Mono<ApiResponse<List<LoanApplicationResponse>>> myApplications() {
        return SecurityUtils.currentUserId()
                .flatMap(loanApplicationService::myApplications)
                .map(apps -> ApiResponse.success(apps, "Loan applications retrieved successfully"));
    }

    @PostMapping("/api/loan-applications/{id}/accept")
    @Operation(summary = "Accept an approved offer", description = "Accepts the lender's offer and books it as a loan for the business.")
    public Mono<ApiResponse<LoanApplicationResponse>> accept(@PathVariable UUID id) {
        return SecurityUtils.currentUserId()
                .flatMap(userId -> loanApplicationService.accept(userId, id))
                .map(app -> ApiResponse.success(app, "Loan offer accepted"));
    }

    @PostMapping("/api/loan-applications/{id}/decline")
    @Operation(summary = "Decline an approved offer")
    public Mono<ApiResponse<LoanApplicationResponse>> decline(@PathVariable UUID id) {
        return SecurityUtils.currentUserId()
                .flatMap(userId -> loanApplicationService.decline(userId, id))
                .map(app -> ApiResponse.success(app, "Loan offer declined"));
    }

    @PostMapping("/api/loan-applications/{id}/withdraw")
    @Operation(summary = "Withdraw an open application")
    public Mono<ApiResponse<LoanApplicationResponse>> withdraw(@PathVariable UUID id) {
        return SecurityUtils.currentUserId()
                .flatMap(userId -> loanApplicationService.withdraw(userId, id))
                .map(app -> ApiResponse.success(app, "Loan application withdrawn"));
    }
}
