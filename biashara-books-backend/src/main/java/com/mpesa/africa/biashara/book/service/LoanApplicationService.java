package com.mpesa.africa.biashara.book.service;

import com.mpesa.africa.biashara.book.exception.CustomException;
import com.mpesa.africa.biashara.book.exception.ForbiddenException;
import com.mpesa.africa.biashara.book.exception.NotFoundException;
import com.mpesa.africa.biashara.book.model.dto.request.ApproveApplicationRequest;
import com.mpesa.africa.biashara.book.model.dto.request.DecisionReasonRequest;
import com.mpesa.africa.biashara.book.model.dto.request.LoanApplicationRequest;
import com.mpesa.africa.biashara.book.model.dto.response.LendingProductResponse;
import com.mpesa.africa.biashara.book.model.dto.response.LoanApplicationResponse;
import com.mpesa.africa.biashara.book.model.dto.response.PageResponse;
import com.mpesa.africa.biashara.book.model.entity.Business;
import com.mpesa.africa.biashara.book.model.entity.FinancialInstitution;
import com.mpesa.africa.biashara.book.model.entity.LendingProduct;
import com.mpesa.africa.biashara.book.model.entity.LoanApplication;
import com.mpesa.africa.biashara.book.model.entity.SystemLoan;
import com.mpesa.africa.biashara.book.model.entity.User;
import com.mpesa.africa.biashara.book.model.enums.LoanApplicationStatus;
import com.mpesa.africa.biashara.book.repository.BusinessRepository;
import com.mpesa.africa.biashara.book.repository.FinancialInstitutionRepository;
import com.mpesa.africa.biashara.book.repository.LendingProductRepository;
import com.mpesa.africa.biashara.book.repository.LoanApplicationRepository;
import com.mpesa.africa.biashara.book.repository.SystemLoanRepository;
import com.mpesa.africa.biashara.book.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.reactive.TransactionalOperator;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Lending products and the loan application lifecycle, for both merchants (apply, accept, decline,
 * withdraw) and lenders (list, approve, deny, request changes).
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class LoanApplicationService {

    /** Months of history used for the score snapshot taken at application time. */
    public static final int SCORE_PERIOD_MONTHS = 12;

    private final LendingProductRepository lendingProductRepository;
    private final LoanApplicationRepository loanApplicationRepository;
    private final FinancialInstitutionRepository financialInstitutionRepository;
    private final BusinessRepository businessRepository;
    private final UserRepository userRepository;
    private final SystemLoanRepository systemLoanRepository;
    private final BusinessScoreService businessScoreService;
    private final TransactionalOperator transactionalOperator;

    // ---------------------------------------------------------------- merchant

    public Mono<List<LendingProductResponse>> listActiveProducts() {
        return Mono.zip(
                lendingProductRepository.findAllActive().collectList(),
                financialInstitutionRepository.findAll().collectMap(FinancialInstitution::getId)
        ).map(t -> t.getT1().stream()
                .map(product -> toProductResponse(product, t.getT2().get(product.getFinancialInstitutionId())))
                .toList());
    }

    public Mono<LoanApplicationResponse> apply(UUID userId, LoanApplicationRequest request) {
        if (!Boolean.TRUE.equals(request.getConsentGiven())) {
            return Mono.error(new CustomException("You must consent to share your business records with the lender"));
        }

        return currentBusinessId(userId).flatMap(businessId -> lendingProductRepository.findById(request.getLendingProductId())
                .filter(product -> Boolean.TRUE.equals(product.getIsActive()))
                .switchIfEmpty(Mono.error(new NotFoundException("Lending product not found")))
                .flatMap(product -> validateAgainstProduct(product, request)
                        .then(loanApplicationRepository.existsOpenByBusinessIdAndLendingProductId(businessId, product.getId()))
                        .flatMap(exists -> exists
                                ? Mono.error(new CustomException("You already have an open application for this product"))
                                : businessScoreService.calculateForBusiness(businessId, SCORE_PERIOD_MONTHS))
                        .flatMap(score -> loanApplicationRepository.save(LoanApplication.builder()
                                .businessId(businessId)
                                .applicantUserId(userId)
                                .financialInstitutionId(product.getFinancialInstitutionId())
                                .lendingProductId(product.getId())
                                .amount(request.getAmount())
                                .tenorMonths(request.getTenorMonths())
                                .purpose(request.getPurpose())
                                .status(LoanApplicationStatus.PENDING)
                                .consentGiven(true)
                                .consentGivenAt(LocalDateTime.now())
                                .scoreAtApplication(score.getScore())
                                .loanLimitAtApplication(score.getLoanLimit())
                                .createdAt(LocalDateTime.now())
                                .updatedAt(LocalDateTime.now())
                                .build()))))
                .doOnNext(saved -> log.info("Loan application {} submitted by user {}", saved.getId(), userId))
                .flatMap(this::enrich);
    }

    public Mono<List<LoanApplicationResponse>> myApplications(UUID userId) {
        return currentBusinessId(userId)
                .flatMap(businessId -> loanApplicationRepository.findByBusinessId(businessId).collectList())
                .flatMap(this::enrich);
    }

    public Mono<LoanApplicationResponse> accept(UUID userId, UUID applicationId) {
        return ownApplication(userId, applicationId)
                .flatMap(app -> {
                    if (app.getStatus() != LoanApplicationStatus.APPROVED) {
                        return Mono.error(new CustomException("Only approved offers can be accepted"));
                    }
                    return financialInstitutionRepository.findById(app.getFinancialInstitutionId())
                            .flatMap(fi -> systemLoanRepository.save(buildSystemLoan(app, fi)))
                            .flatMap(loan -> {
                                app.setSystemLoanId(loan.getId());
                                app.setStatus(LoanApplicationStatus.ACCEPTED);
                                app.setUpdatedAt(LocalDateTime.now());
                                return loanApplicationRepository.save(app);
                            })
                            .as(transactionalOperator::transactional);
                })
                .flatMap(this::enrich);
    }

    public Mono<LoanApplicationResponse> decline(UUID userId, UUID applicationId) {
        return ownApplication(userId, applicationId)
                .flatMap(app -> transition(app, Set.of(LoanApplicationStatus.APPROVED), LoanApplicationStatus.DECLINED,
                        "Only approved offers can be declined"))
                .flatMap(this::enrich);
    }

    public Mono<LoanApplicationResponse> withdraw(UUID userId, UUID applicationId) {
        return ownApplication(userId, applicationId)
                .flatMap(app -> transition(app, Set.of(LoanApplicationStatus.PENDING, LoanApplicationStatus.MODIFICATION_REQUESTED),
                        LoanApplicationStatus.WITHDRAWN, "Only open applications can be withdrawn"))
                .flatMap(this::enrich);
    }

    // ------------------------------------------------------------------ lender

    public Mono<UUID> lenderInstitutionId(UUID lenderUserId) {
        return userRepository.findById(lenderUserId)
                .flatMap(user -> Mono.justOrEmpty(user.getFinancialInstitutionId()))
                .switchIfEmpty(Mono.error(new ForbiddenException("User is not linked to a financial institution")));
    }

    public Mono<PageResponse<LoanApplicationResponse>> lenderList(UUID lenderUserId, LoanApplicationStatus status,
                                                                  int page, int size) {
        long offset = (long) (page - 1) * size;
        return lenderInstitutionId(lenderUserId).flatMap(fiId -> {
            Mono<List<LoanApplication>> rows = status == null
                    ? loanApplicationRepository.findByFinancialInstitutionId(fiId, size, offset).collectList()
                    : loanApplicationRepository.findByFinancialInstitutionIdAndStatus(fiId, status.name(), size, offset).collectList();
            Mono<Long> total = status == null
                    ? loanApplicationRepository.countByFinancialInstitutionId(fiId)
                    : loanApplicationRepository.countByFinancialInstitutionIdAndStatus(fiId, status.name());

            return Mono.zip(rows.flatMap(this::enrich), total)
                    .map(t -> toPage(t.getT1(), page, size, t.getT2()));
        });
    }

    public Mono<Map<LoanApplicationStatus, Long>> lenderStatusCounts(UUID lenderUserId) {
        return lenderInstitutionId(lenderUserId).flatMap(fiId -> Flux
                .fromArray(LoanApplicationStatus.values())
                .flatMap(status -> loanApplicationRepository.countByFinancialInstitutionIdAndStatus(fiId, status.name())
                        .map(count -> Map.entry(status, count)))
                .collectMap(Map.Entry::getKey, Map.Entry::getValue));
    }

    public Mono<LoanApplicationResponse> lenderGet(UUID lenderUserId, UUID applicationId) {
        return lenderApplication(lenderUserId, applicationId).flatMap(this::enrich);
    }

    public Mono<LoanApplicationResponse> approve(UUID lenderUserId, UUID applicationId, ApproveApplicationRequest request) {
        return lenderApplication(lenderUserId, applicationId)
                .flatMap(app -> {
                    app.setOfferAmount(request.getOfferAmount());
                    app.setOfferTenorMonths(request.getOfferTenorMonths());
                    app.setOfferInterestRate(request.getOfferInterestRate());
                    app.setLenderNotes(request.getNotes());
                    app.setDecisionReason(null);
                    return decide(app, lenderUserId, LoanApplicationStatus.APPROVED);
                })
                .flatMap(this::enrich);
    }

    public Mono<LoanApplicationResponse> deny(UUID lenderUserId, UUID applicationId, DecisionReasonRequest request) {
        return lenderApplication(lenderUserId, applicationId)
                .flatMap(app -> {
                    app.setDecisionReason(request.getReason());
                    app.setLenderNotes(request.getNotes());
                    return decide(app, lenderUserId, LoanApplicationStatus.DENIED);
                })
                .flatMap(this::enrich);
    }

    public Mono<LoanApplicationResponse> requestModification(UUID lenderUserId, UUID applicationId,
                                                             DecisionReasonRequest request) {
        return lenderApplication(lenderUserId, applicationId)
                .flatMap(app -> {
                    app.setDecisionReason(request.getReason());
                    app.setLenderNotes(request.getNotes());
                    return decide(app, lenderUserId, LoanApplicationStatus.MODIFICATION_REQUESTED);
                })
                .flatMap(this::enrich);
    }

    /** Lenders may only see a business's records once it has consented to share them with that lender. */
    public Mono<UUID> assertConsent(UUID lenderUserId, UUID businessId) {
        return lenderInstitutionId(lenderUserId)
                .flatMap(fiId -> loanApplicationRepository.existsConsentedByBusinessIdAndFinancialInstitutionId(businessId, fiId)
                        .flatMap(consented -> consented
                                ? Mono.just(fiId)
                                : Mono.error(new ForbiddenException("This business has not shared its records with you"))));
    }

    /** Enriches applications with business, applicant, product and institution details. */
    public Mono<List<LoanApplicationResponse>> enrich(List<LoanApplication> apps) {
        if (apps.isEmpty()) {
            return Mono.just(List.of());
        }
        Mono<Map<UUID, Business>> businesses = businessRepository
                .findAllById(ids(apps, LoanApplication::getBusinessId)).collectMap(Business::getId);
        Mono<Map<UUID, User>> users = userRepository
                .findAllById(ids(apps, LoanApplication::getApplicantUserId)).collectMap(User::getId);
        Mono<Map<UUID, LendingProduct>> products = lendingProductRepository
                .findAllById(ids(apps, LoanApplication::getLendingProductId)).collectMap(LendingProduct::getId);
        Mono<Map<UUID, FinancialInstitution>> institutions = financialInstitutionRepository
                .findAllById(ids(apps, LoanApplication::getFinancialInstitutionId)).collectMap(FinancialInstitution::getId);

        return Mono.zip(businesses, users, products, institutions).map(t -> apps.stream()
                .map(app -> toResponse(app,
                        t.getT1().get(app.getBusinessId()),
                        t.getT2().get(app.getApplicantUserId()),
                        t.getT3().get(app.getLendingProductId()),
                        t.getT4().get(app.getFinancialInstitutionId())))
                .toList());
    }

    // ---------------------------------------------------------------- helpers

    private Mono<LoanApplicationResponse> enrich(LoanApplication app) {
        return enrich(List.of(app)).map(list -> list.get(0));
    }

    private Mono<UUID> currentBusinessId(UUID userId) {
        return userRepository.findById(userId)
                .switchIfEmpty(Mono.error(new CustomException("User not found")))
                .flatMap(user -> Mono.justOrEmpty(user.getCurrentBusinessId())
                        .switchIfEmpty(Mono.error(new CustomException("No current business set"))));
    }

    private Mono<LoanApplication> ownApplication(UUID userId, UUID applicationId) {
        return currentBusinessId(userId)
                .flatMap(businessId -> loanApplicationRepository.findById(applicationId)
                        .filter(app -> app.getBusinessId().equals(businessId)))
                .switchIfEmpty(Mono.error(new NotFoundException("Loan application not found")));
    }

    private Mono<LoanApplication> lenderApplication(UUID lenderUserId, UUID applicationId) {
        return lenderInstitutionId(lenderUserId)
                .flatMap(fiId -> loanApplicationRepository.findById(applicationId)
                        .filter(app -> app.getFinancialInstitutionId().equals(fiId)))
                .switchIfEmpty(Mono.error(new NotFoundException("Loan application not found")));
    }

    private Mono<LoanApplication> decide(LoanApplication app, UUID lenderUserId, LoanApplicationStatus next) {
        if (!app.getStatus().isOpen()) {
            return Mono.error(new CustomException("This application has already been decided"));
        }
        app.setStatus(next);
        app.setDecidedByUserId(lenderUserId);
        app.setDecidedAt(LocalDateTime.now());
        app.setUpdatedAt(LocalDateTime.now());
        return loanApplicationRepository.save(app);
    }

    private Mono<LoanApplication> transition(LoanApplication app, Set<LoanApplicationStatus> from,
                                             LoanApplicationStatus to, String error) {
        if (!from.contains(app.getStatus())) {
            return Mono.error(new CustomException(error));
        }
        app.setStatus(to);
        app.setUpdatedAt(LocalDateTime.now());
        return loanApplicationRepository.save(app);
    }

    private Mono<Void> validateAgainstProduct(LendingProduct product, LoanApplicationRequest request) {
        if (request.getAmount().compareTo(product.getMinAmount()) < 0
                || request.getAmount().compareTo(product.getMaxAmount()) > 0) {
            return Mono.error(new CustomException(String.format("Amount must be between KES %s and KES %s",
                    product.getMinAmount().toPlainString(), product.getMaxAmount().toPlainString())));
        }
        if (request.getTenorMonths() < product.getMinTenorMonths()
                || request.getTenorMonths() > product.getMaxTenorMonths()) {
            return Mono.error(new CustomException(String.format("Tenor must be between %d and %d months",
                    product.getMinTenorMonths(), product.getMaxTenorMonths())));
        }
        return Mono.empty();
    }

    /** Simple-interest repayment schedule for an accepted offer. */
    private SystemLoan buildSystemLoan(LoanApplication app, FinancialInstitution fi) {
        int tenor = app.getOfferTenorMonths();
        BigDecimal interest = app.getOfferAmount()
                .multiply(app.getOfferInterestRate())
                .multiply(BigDecimal.valueOf(tenor))
                .divide(BigDecimal.valueOf(1200), 2, RoundingMode.HALF_UP);
        BigDecimal balance = app.getOfferAmount().add(interest);

        return SystemLoan.builder()
                .institutionName(fi.getName())
                .institutionType(fi.getInstitutionType())
                .institutionLogoUrl(fi.getLogoUrl())
                .loanBalance(balance)
                .monthlyRepaymentAmount(balance.divide(BigDecimal.valueOf(tenor), 2, RoundingMode.HALF_UP))
                .endDate(LocalDate.now().plusMonths(tenor))
                .userId(app.getApplicantUserId())
                .businessId(app.getBusinessId())
                .build();
    }

    private static Set<UUID> ids(List<LoanApplication> apps, Function<LoanApplication, UUID> getter) {
        return apps.stream().map(getter).filter(Objects::nonNull).collect(Collectors.toSet());
    }

    public static <T> PageResponse<T> toPage(List<T> content, int page, int size, long total) {
        int totalPages = (int) Math.ceil((double) total / size);
        return PageResponse.<T>builder()
                .content(content)
                .page(page)
                .size(size)
                .totalElements(total)
                .totalPages(totalPages)
                .first(page == 1)
                .last(page >= totalPages)
                .empty(content.isEmpty())
                .build();
    }

    static LendingProductResponse toProductResponse(LendingProduct product, FinancialInstitution fi) {
        return LendingProductResponse.builder()
                .id(product.getId())
                .financialInstitutionId(product.getFinancialInstitutionId())
                .institutionName(fi != null ? fi.getName() : null)
                .institutionType(fi != null ? fi.getInstitutionType() : null)
                .institutionLogoUrl(fi != null ? fi.getLogoUrl() : null)
                .name(product.getName())
                .description(product.getDescription())
                .interestRate(product.getInterestRate())
                .minAmount(product.getMinAmount())
                .maxAmount(product.getMaxAmount())
                .minTenorMonths(product.getMinTenorMonths())
                .maxTenorMonths(product.getMaxTenorMonths())
                .minHealthScore(product.getMinHealthScore())
                .isActive(product.getIsActive())
                .createdAt(product.getCreatedAt())
                .updatedAt(product.getUpdatedAt())
                .build();
    }

    private LoanApplicationResponse toResponse(LoanApplication app, Business business, User applicant,
                                               LendingProduct product, FinancialInstitution fi) {
        return LoanApplicationResponse.builder()
                .id(app.getId())
                .businessId(app.getBusinessId())
                .businessName(business != null ? business.getName() : null)
                .applicantUserId(app.getApplicantUserId())
                .applicantName(applicant != null ? applicant.getUsername() : null)
                .applicantPhone(applicant != null ? applicant.getPhoneNumber() : null)
                .financialInstitutionId(app.getFinancialInstitutionId())
                .institutionName(fi != null ? fi.getName() : null)
                .institutionLogoUrl(fi != null ? fi.getLogoUrl() : null)
                .lendingProductId(app.getLendingProductId())
                .productName(product != null ? product.getName() : null)
                .productInterestRate(product != null ? product.getInterestRate() : null)
                .amount(app.getAmount())
                .tenorMonths(app.getTenorMonths())
                .purpose(app.getPurpose())
                .status(app.getStatus())
                .consentGiven(app.getConsentGiven())
                .consentGivenAt(app.getConsentGivenAt())
                .scoreAtApplication(app.getScoreAtApplication())
                .loanLimitAtApplication(app.getLoanLimitAtApplication())
                .lenderNotes(app.getLenderNotes())
                .decisionReason(app.getDecisionReason())
                .offerAmount(app.getOfferAmount())
                .offerTenorMonths(app.getOfferTenorMonths())
                .offerInterestRate(app.getOfferInterestRate())
                .decidedAt(app.getDecidedAt())
                .systemLoanId(app.getSystemLoanId())
                .createdAt(app.getCreatedAt())
                .updatedAt(app.getUpdatedAt())
                .build();
    }
}
