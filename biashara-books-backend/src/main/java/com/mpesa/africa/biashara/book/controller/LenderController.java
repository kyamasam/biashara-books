package com.mpesa.africa.biashara.book.controller;

import com.mpesa.africa.biashara.book.model.dto.request.ApproveApplicationRequest;
import com.mpesa.africa.biashara.book.model.dto.request.DecisionReasonRequest;
import com.mpesa.africa.biashara.book.model.dto.request.LendingProductRequest;
import com.mpesa.africa.biashara.book.model.dto.request.LendingProductStatusRequest;
import com.mpesa.africa.biashara.book.model.dto.response.ApiResponse;
import com.mpesa.africa.biashara.book.model.dto.response.BusinessLoansResponse;
import com.mpesa.africa.biashara.book.model.dto.response.BusinessOverviewResponse;
import com.mpesa.africa.biashara.book.model.dto.response.LenderBusinessSummary;
import com.mpesa.africa.biashara.book.model.dto.response.LenderExpenseResponse;
import com.mpesa.africa.biashara.book.model.dto.response.LendingProductResponse;
import com.mpesa.africa.biashara.book.model.dto.response.LoanApplicationResponse;
import com.mpesa.africa.biashara.book.model.dto.response.MonthlyPerformancePoint;
import com.mpesa.africa.biashara.book.model.dto.response.PageResponse;
import com.mpesa.africa.biashara.book.model.entity.Transaction;
import com.mpesa.africa.biashara.book.model.enums.LoanApplicationStatus;
import com.mpesa.africa.biashara.book.service.LenderBusinessService;
import com.mpesa.africa.biashara.book.service.LendingProductService;
import com.mpesa.africa.biashara.book.service.LoanApplicationService;
import com.mpesa.africa.biashara.book.util.SecurityUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Mono;

import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Lender (financial institution) portal: the application queue, decisions, and a consent-gated view of
 * each applicant business's books. Restricted to ROLE_FINANCIAL_INSTITUTION in SecurityConfig.
 */
@RestController
@RequestMapping("/api/lender")
@RequiredArgsConstructor
@Tag(name = "lender", description = "Financial institution portal: loan applications and applicant business insight")
public class LenderController {

    private final LoanApplicationService loanApplicationService;
    private final LenderBusinessService lenderBusinessService;
    private final LendingProductService lendingProductService;

    // ----------------------------------------------------------- applications

    @GetMapping("/applications")
    @Operation(summary = "List loan applications made to my institution")
    public Mono<ApiResponse<PageResponse<LoanApplicationResponse>>> listApplications(
            @Parameter(description = "Filter by status (omit for all)") @RequestParam(required = false) LoanApplicationStatus status,
            @Parameter(description = "One-based page number") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "Page size (1–100)") @RequestParam(defaultValue = "20") int size) {
        return SecurityUtils.currentUserId()
                .flatMap(userId -> loanApplicationService.lenderList(userId, status, Math.max(page, 1), clampSize(size)))
                .map(result -> ApiResponse.success(result, "Loan applications retrieved successfully"));
    }

    @GetMapping("/applications/counts")
    @Operation(summary = "Count applications by status")
    public Mono<ApiResponse<Map<LoanApplicationStatus, Long>>> statusCounts() {
        return SecurityUtils.currentUserId()
                .flatMap(loanApplicationService::lenderStatusCounts)
                .map(counts -> ApiResponse.success(counts, "Application counts retrieved successfully"));
    }

    @GetMapping("/applications/{id}")
    @Operation(summary = "Get a loan application")
    public Mono<ApiResponse<LoanApplicationResponse>> getApplication(@PathVariable UUID id) {
        return SecurityUtils.currentUserId()
                .flatMap(userId -> loanApplicationService.lenderGet(userId, id))
                .map(app -> ApiResponse.success(app, "Loan application retrieved successfully"));
    }

    @PostMapping("/applications/{id}/approve")
    @Operation(summary = "Approve an application with an offer", description = "The merchant must then accept the offer.")
    public Mono<ApiResponse<LoanApplicationResponse>> approve(@PathVariable UUID id,
                                                              @Valid @RequestBody ApproveApplicationRequest request) {
        return SecurityUtils.currentUserId()
                .flatMap(userId -> loanApplicationService.approve(userId, id, request))
                .map(app -> ApiResponse.success(app, "Application approved"));
    }

    @PostMapping("/applications/{id}/deny")
    @Operation(summary = "Deny an application")
    public Mono<ApiResponse<LoanApplicationResponse>> deny(@PathVariable UUID id,
                                                           @Valid @RequestBody DecisionReasonRequest request) {
        return SecurityUtils.currentUserId()
                .flatMap(userId -> loanApplicationService.deny(userId, id, request))
                .map(app -> ApiResponse.success(app, "Application denied"));
    }

    @PostMapping("/applications/{id}/request-modification")
    @Operation(summary = "Ask the merchant to change the application")
    public Mono<ApiResponse<LoanApplicationResponse>> requestModification(@PathVariable UUID id,
                                                                          @Valid @RequestBody DecisionReasonRequest request) {
        return SecurityUtils.currentUserId()
                .flatMap(userId -> loanApplicationService.requestModification(userId, id, request))
                .map(app -> ApiResponse.success(app, "Changes requested"));
    }

    // ------------------------------------------------------- lending products

    @GetMapping("/lending-products")
    @Operation(summary = "List my institution's lending products", description = "Includes inactive products.")
    public Mono<ApiResponse<List<LendingProductResponse>>> listProducts() {
        return SecurityUtils.currentUserId()
                .flatMap(lendingProductService::listForLender)
                .map(list -> ApiResponse.success(list, "Lending products retrieved successfully"));
    }

    @PostMapping("/lending-products")
    @Operation(summary = "Create a lending product",
            description = "Sets the interest rate, amount range, tenor range and minimum health score.")
    public Mono<ApiResponse<LendingProductResponse>> createProduct(@Valid @RequestBody LendingProductRequest request) {
        return SecurityUtils.currentUserId()
                .flatMap(userId -> lendingProductService.create(userId, request))
                .map(product -> ApiResponse.success(product, "Lending product created"));
    }

    @PutMapping("/lending-products/{id}")
    @Operation(summary = "Update a lending product", description = "Rate changes apply to new applications only.")
    public Mono<ApiResponse<LendingProductResponse>> updateProduct(@PathVariable UUID id,
                                                                  @Valid @RequestBody LendingProductRequest request) {
        return SecurityUtils.currentUserId()
                .flatMap(userId -> lendingProductService.update(userId, id, request))
                .map(product -> ApiResponse.success(product, "Lending product updated"));
    }

    @PatchMapping("/lending-products/{id}/status")
    @Operation(summary = "Activate or deactivate a lending product", description = "Inactive products are hidden from merchants.")
    public Mono<ApiResponse<LendingProductResponse>> setProductStatus(@PathVariable UUID id,
                                                                     @Valid @RequestBody LendingProductStatusRequest request) {
        return SecurityUtils.currentUserId()
                .flatMap(userId -> lendingProductService.setActive(userId, id, request.getIsActive()))
                .map(product -> ApiResponse.success(product,
                        Boolean.TRUE.equals(request.getIsActive()) ? "Product activated" : "Product deactivated"));
    }

    // ------------------------------------------------------------- businesses

    @GetMapping("/businesses")
    @Operation(summary = "List businesses that have applied to my institution",
            description = "One row per business with its latest application and current 12-month score.")
    public Mono<ApiResponse<List<LenderBusinessSummary>>> listBusinesses() {
        return SecurityUtils.currentUserId()
                .flatMap(lenderBusinessService::listBusinesses)
                .map(list -> ApiResponse.success(list, "Businesses retrieved successfully"));
    }

    @GetMapping("/businesses/{businessId}/overview")
    @Operation(summary = "Business profile, score and loan limit")
    public Mono<ApiResponse<BusinessOverviewResponse>> overview(
            @PathVariable UUID businessId,
            @Parameter(description = "Months of history for the score (1–12, default 12)") @RequestParam(defaultValue = "12") int months) {
        return SecurityUtils.currentUserId()
                .flatMap(userId -> lenderBusinessService.overview(userId, businessId, clampMonths(months)))
                .map(result -> ApiResponse.success(result, "Business overview retrieved successfully"));
    }

    @GetMapping("/businesses/{businessId}/performance")
    @Operation(summary = "Monthly performance series", description = "Sales, expenses, profit, transaction volume and score per month.")
    public Mono<ApiResponse<List<MonthlyPerformancePoint>>> performance(
            @PathVariable UUID businessId,
            @Parameter(description = "Number of months (1–24, default 12)") @RequestParam(defaultValue = "12") int months) {
        return SecurityUtils.currentUserId()
                .flatMap(userId -> lenderBusinessService.performance(userId, businessId, Math.max(1, Math.min(months, 24))))
                .map(result -> ApiResponse.success(result, "Business performance retrieved successfully"));
    }

    @GetMapping("/businesses/{businessId}/transactions")
    @Operation(summary = "Business transactions (paged)")
    public Mono<ApiResponse<PageResponse<Transaction>>> transactions(
            @PathVariable UUID businessId,
            @Parameter(description = "One-based page number") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "Page size (1–100)") @RequestParam(defaultValue = "20") int size) {
        return SecurityUtils.currentUserId()
                .flatMap(userId -> lenderBusinessService.transactions(userId, businessId, Math.max(page, 1), clampSize(size)))
                .map(result -> ApiResponse.success(result, "Transactions retrieved successfully"));
    }

    @GetMapping("/businesses/{businessId}/expenses")
    @Operation(summary = "Business expenses (paged)")
    public Mono<ApiResponse<PageResponse<LenderExpenseResponse>>> expenses(
            @PathVariable UUID businessId,
            @Parameter(description = "One-based page number") @RequestParam(defaultValue = "1") int page,
            @Parameter(description = "Page size (1–100)") @RequestParam(defaultValue = "20") int size) {
        return SecurityUtils.currentUserId()
                .flatMap(userId -> lenderBusinessService.expenses(userId, businessId, Math.max(page, 1), clampSize(size)))
                .map(result -> ApiResponse.success(result, "Expenses retrieved successfully"));
    }

    @GetMapping("/businesses/{businessId}/loans")
    @Operation(summary = "Existing loans", description = "Loans taken through Biashara Books plus loans the merchant declared elsewhere.")
    public Mono<ApiResponse<BusinessLoansResponse>> loans(@PathVariable UUID businessId) {
        return SecurityUtils.currentUserId()
                .flatMap(userId -> lenderBusinessService.existingLoans(userId, businessId))
                .map(result -> ApiResponse.success(result, "Existing loans retrieved successfully"));
    }

    private static int clampSize(int size) {
        return Math.max(1, Math.min(size, 100));
    }

    private static int clampMonths(int months) {
        return Math.max(1, Math.min(months, 12));
    }
}
