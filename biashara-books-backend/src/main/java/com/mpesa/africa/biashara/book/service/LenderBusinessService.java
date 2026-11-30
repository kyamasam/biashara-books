package com.mpesa.africa.biashara.book.service;

import com.mpesa.africa.biashara.book.exception.NotFoundException;
import com.mpesa.africa.biashara.book.model.dto.response.BusinessLoansResponse;
import com.mpesa.africa.biashara.book.model.dto.response.BusinessOverviewResponse;
import com.mpesa.africa.biashara.book.model.dto.response.ExistingLoanResponse;
import com.mpesa.africa.biashara.book.model.dto.response.LenderBusinessSummary;
import com.mpesa.africa.biashara.book.model.dto.response.LenderExpenseResponse;
import com.mpesa.africa.biashara.book.model.dto.response.MonthlyPerformancePoint;
import com.mpesa.africa.biashara.book.model.dto.response.PageResponse;
import com.mpesa.africa.biashara.book.model.entity.Business;
import com.mpesa.africa.biashara.book.model.entity.ExpenseType;
import com.mpesa.africa.biashara.book.model.entity.Industry;
import com.mpesa.africa.biashara.book.model.entity.LoanApplication;
import com.mpesa.africa.biashara.book.model.entity.Transaction;
import com.mpesa.africa.biashara.book.model.entity.User;
import com.mpesa.africa.biashara.book.repository.BusinessRepository;
import com.mpesa.africa.biashara.book.repository.ExpenseRepository;
import com.mpesa.africa.biashara.book.repository.ExpenseTypeRepository;
import com.mpesa.africa.biashara.book.repository.IndustryRepository;
import com.mpesa.africa.biashara.book.repository.LoanApplicationRepository;
import com.mpesa.africa.biashara.book.repository.LoanRepository;
import com.mpesa.africa.biashara.book.repository.SystemLoanRepository;
import com.mpesa.africa.biashara.book.repository.TransactionRepository;
import com.mpesa.africa.biashara.book.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.function.Function;
import java.util.UUID;

/**
 * Read-only view of an applicant business for a lender. Every call is gated on the business having
 * consented to share its records with the lender's institution.
 */
@Service
@RequiredArgsConstructor
public class LenderBusinessService {

    private final LoanApplicationService loanApplicationService;
    private final BusinessScoreService businessScoreService;
    private final BusinessPerformanceService businessPerformanceService;
    private final LoanApplicationRepository loanApplicationRepository;
    private final BusinessRepository businessRepository;
    private final UserRepository userRepository;
    private final IndustryRepository industryRepository;
    private final TransactionRepository transactionRepository;
    private final ExpenseRepository expenseRepository;
    private final ExpenseTypeRepository expenseTypeRepository;
    private final LoanRepository loanRepository;
    private final SystemLoanRepository systemLoanRepository;

    public Mono<List<LenderBusinessSummary>> listBusinesses(UUID lenderUserId) {
        return loanApplicationService.lenderInstitutionId(lenderUserId)
                .flatMap(fiId -> loanApplicationRepository.findLatestPerBusinessByFinancialInstitutionId(fiId)
                        .concatMap(latest -> summarise(latest, fiId))
                        .collectSortedList(Comparator.comparing(LenderBusinessSummary::getLastAppliedAt,
                                Comparator.nullsLast(Comparator.reverseOrder()))));
    }

    public Mono<BusinessOverviewResponse> overview(UUID lenderUserId, UUID businessId, int months) {
        return loanApplicationService.assertConsent(lenderUserId, businessId)
                .then(findBusiness(businessId))
                .flatMap(business -> Mono.zip(
                        businessScoreService.calculateForBusiness(businessId, months),
                        loans(businessId),
                        userRepository.findById(business.getUserId()).map(Optional::of).defaultIfEmpty(Optional.empty()),
                        industryName(business)
                ).map(t -> {
                    User owner = t.getT3().orElse(null);
                    return BusinessOverviewResponse.builder()
                            .businessId(business.getId())
                            .businessName(business.getName())
                            .industry(t.getT4().isEmpty() ? null : t.getT4())
                            .shortCode(business.getShortCode())
                            .ownerName(owner != null ? owner.getUsername() : null)
                            .ownerPhone(owner != null ? owner.getPhoneNumber() : null)
                            .memberSince(business.getCreatedAt())
                            .score(t.getT1())
                            .profit(t.getT1().getSalesTotal().subtract(t.getT1().getExpenses()))
                            .existingDebt(t.getT2().getTotalBalance())
                            .monthlyRepayments(t.getT2().getTotalMonthlyRepayment())
                            .build();
                }));
    }

    public Mono<List<MonthlyPerformancePoint>> performance(UUID lenderUserId, UUID businessId, int months) {
        return loanApplicationService.assertConsent(lenderUserId, businessId)
                .then(businessPerformanceService.monthly(businessId, months));
    }

    public Mono<PageResponse<Transaction>> transactions(UUID lenderUserId, UUID businessId, int page, int size) {
        long offset = (long) (page - 1) * size;
        return loanApplicationService.assertConsent(lenderUserId, businessId)
                .then(Mono.zip(
                        transactionRepository.findByBusinessId(businessId, size, offset)
                                .map(this::stripCallback)
                                .collectList(),
                        transactionRepository.countByBusinessId(businessId)))
                .map(t -> LoanApplicationService.toPage(t.getT1(), page, size, t.getT2()));
    }

    public Mono<PageResponse<LenderExpenseResponse>> expenses(UUID lenderUserId, UUID businessId, int page, int size) {
        long offset = (long) (page - 1) * size;
        return loanApplicationService.assertConsent(lenderUserId, businessId)
                .then(Mono.zip(
                        expenseRepository.findByBusinessIdPaged(businessId, size, offset).collectList(),
                        expenseRepository.countByBusinessId(businessId),
                        expenseTypeRepository.findAll().collectMap(ExpenseType::getId, ExpenseType::getName)))
                .map(t -> {
                    Map<UUID, String> types = t.getT3();
                    List<LenderExpenseResponse> content = t.getT1().stream()
                            .map(expense -> LenderExpenseResponse.builder()
                                    .id(expense.getId())
                                    .expenseType(types.get(expense.getExpenseTypeId()))
                                    .otherName(expense.getOtherName())
                                    .amount(expense.getExpenseAmount())
                                    .paymentMethod(expense.getPaymentMethod())
                                    .status(expense.getExpenseStatus())
                                    .createdAt(expense.getCreatedAt())
                                    .build())
                            .toList();
                    return LoanApplicationService.toPage(content, page, size, t.getT2());
                });
    }

    public Mono<BusinessLoansResponse> existingLoans(UUID lenderUserId, UUID businessId) {
        return loanApplicationService.assertConsent(lenderUserId, businessId).then(loans(businessId));
    }

    // ---------------------------------------------------------------- helpers

    private Mono<LenderBusinessSummary> summarise(LoanApplication latest, UUID fiId) {
        UUID businessId = latest.getBusinessId();
        return findBusiness(businessId).flatMap(business -> Mono.zip(
                userRepository.findById(business.getUserId()).map(Optional::of).defaultIfEmpty(Optional.empty()),
                loanApplicationRepository.countByBusinessIdAndFinancialInstitutionId(businessId, fiId),
                businessScoreService.calculateForBusiness(businessId, LoanApplicationService.SCORE_PERIOD_MONTHS)
        ).map(t -> {
            User owner = t.getT1().orElse(null);
            return LenderBusinessSummary.builder()
                    .businessId(businessId)
                    .businessName(business.getName())
                    .ownerName(owner != null ? owner.getUsername() : null)
                    .ownerPhone(owner != null ? owner.getPhoneNumber() : null)
                    .latestApplicationId(latest.getId())
                    .latestStatus(latest.getStatus())
                    .latestAmount(latest.getAmount())
                    .lastAppliedAt(latest.getCreatedAt())
                    .applicationsCount(t.getT2())
                    .score(t.getT3().getScore())
                    .loanLimit(t.getT3().getLoanLimit())
                    .build();
        }));
    }

    private Mono<BusinessLoansResponse> loans(UUID businessId) {
        Flux<ExistingLoanResponse> system = systemLoanRepository.findByBusinessId(businessId)
                .map(loan -> ExistingLoanResponse.builder()
                        .id(loan.getId())
                        .source("SYSTEM")
                        .institutionName(loan.getInstitutionName())
                        .institutionType(loan.getInstitutionType())
                        .institutionLogoUrl(loan.getInstitutionLogoUrl())
                        .loanBalance(loan.getLoanBalance())
                        .monthlyRepaymentAmount(loan.getMonthlyRepaymentAmount())
                        .endDate(loan.getEndDate())
                        .build());

        Flux<ExistingLoanResponse> other = businessScoreService.findMemberUserIds(businessId)
                .flatMapMany(userIds -> userIds.isEmpty() ? Flux.empty() : loanRepository.findAllOtherLoansByUserIds(userIds))
                .map(loan -> ExistingLoanResponse.builder()
                        .id(loan.getId())
                        .source("OTHER")
                        .institutionName(loan.getInstitutionName())
                        .institutionType(loan.getInstitutionType())
                        .loanBalance(loan.getLoanBalance())
                        .monthlyRepaymentAmount(loan.getMonthlyRepaymentAmount())
                        .endDate(loan.getEndDate())
                        .build());

        return Flux.concat(system, other).collectList().map(list -> BusinessLoansResponse.builder()
                .loans(new ArrayList<>(list))
                .totalBalance(sum(list, ExistingLoanResponse::getLoanBalance))
                .totalMonthlyRepayment(sum(list, ExistingLoanResponse::getMonthlyRepaymentAmount))
                .build());
    }

    private Mono<Business> findBusiness(UUID businessId) {
        return businessRepository.findById(businessId)
                .switchIfEmpty(Mono.error(new NotFoundException("Business not found")));
    }

    private Mono<String> industryName(Business business) {
        if (business.getIndustryId() == null) {
            return Mono.just("");
        }
        return industryRepository.findById(business.getIndustryId()).map(Industry::getName).defaultIfEmpty("");
    }

    /** The raw M-PESA callback payload is internal; lenders get the tagged transaction only. */
    private Transaction stripCallback(Transaction transaction) {
        transaction.setCallbackResp(null);
        return transaction;
    }

    private static BigDecimal sum(List<ExistingLoanResponse> loans,
                                  Function<ExistingLoanResponse, BigDecimal> getter) {
        return loans.stream().map(getter).filter(Objects::nonNull).reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
