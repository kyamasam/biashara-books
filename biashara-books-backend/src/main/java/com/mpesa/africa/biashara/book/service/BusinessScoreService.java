package com.mpesa.africa.biashara.book.service;

import com.mpesa.africa.biashara.book.exception.CustomException;
import com.mpesa.africa.biashara.book.model.dto.response.BusinessScoreResponse;
import com.mpesa.africa.biashara.book.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class BusinessScoreService {

    // Benchmarks — the amount at which a component contributes its full weight.
    private static final BigDecimal SALES_BENCHMARK = new BigDecimal("100000");
    private static final BigDecimal TX_BENCHMARK = new BigDecimal("50000");
    private static final BigDecimal LOAN_MULTIPLIER = new BigDecimal("3.0");

    // Component weights (must sum to 1.0)
    private static final BigDecimal WEIGHT_SALES = new BigDecimal("0.35");
    private static final BigDecimal WEIGHT_TX = new BigDecimal("0.25");
    private static final BigDecimal WEIGHT_EXPENSE = new BigDecimal("0.25");
    private static final BigDecimal WEIGHT_LOAN = new BigDecimal("0.15");

    private static final BigDecimal HUNDRED = new BigDecimal("100");

    private final SalesRepository salesRepository;
    private final TransactionRepository transactionRepository;
    private final ExpenseRepository expenseRepository;
    private final LoanRepository loanRepository;
    private final SystemLoanRepository systemLoanRepository;
    private final UserRepository userRepository;
    private final BusinessUserRepository businessUserRepository;

    public Mono<BusinessScoreResponse> calculateScore(UUID userId, int periodMonths) {
        LocalDateTime periodEnd = LocalDateTime.now();
        LocalDateTime periodStart = periodEnd.minusMonths(periodMonths);

        return resolveBusinessId(userId)
                .flatMap(businessId -> fetchAggregates(List.of(userId), businessId, periodStart, periodEnd)
                        .map(agg -> buildResponse(businessId, agg, periodMonths, periodStart, periodEnd)));
    }

    /**
     * Scores a business directly (used by lenders). Sales and declared loans are attributed to
     * every member of the business: the owner plus users linked through business_user.
     */
    public Mono<BusinessScoreResponse> calculateForBusiness(UUID businessId, int periodMonths) {
        LocalDateTime periodEnd = LocalDateTime.now();
        LocalDateTime periodStart = periodEnd.minusMonths(periodMonths);

        return findMemberUserIds(businessId)
                .flatMap(userIds -> fetchAggregates(userIds, businessId, periodStart, periodEnd))
                .map(agg -> buildResponse(businessId, agg, periodMonths, periodStart, periodEnd));
    }

    public Mono<List<UUID>> findMemberUserIds(UUID businessId) {
        return businessUserRepository.findMemberUserIds(businessId).collectList();
    }

    /**
     * Pure scoring of a set of aggregates over {@code periodMonths}; also used for per-month scores.
     * Benchmarks are monthly, so they scale with the period, and the loan limit is based on average
     * monthly sales. A one-month period behaves exactly as the original score.
     */
    public ScoreResult score(BigDecimal sales, BigDecimal tx, BigDecimal expenses, BigDecimal loans, int periodMonths) {
        BigDecimal months = BigDecimal.valueOf(Math.max(periodMonths, 1));

        // Normalised signals (capped at 1.0)
        BigDecimal normSales = sales.divide(SALES_BENCHMARK.multiply(months), 10, RoundingMode.HALF_UP).min(BigDecimal.ONE);
        BigDecimal normTx = tx.divide(TX_BENCHMARK.multiply(months), 10, RoundingMode.HALF_UP).min(BigDecimal.ONE);

        // Ratio signals (0..1, lower is better for expenses/loans)
        BigDecimal salesFloor = sales.max(BigDecimal.ONE);
        BigDecimal expenseRatio = expenses.divide(salesFloor, 10, RoundingMode.HALF_UP).min(BigDecimal.ONE);
        // Outstanding debt is measured against one month of average sales
        BigDecimal monthlySales = sales.divide(months, 10, RoundingMode.HALF_UP);
        BigDecimal loanBurden = loans.divide(monthlySales.max(BigDecimal.ONE), 10, RoundingMode.HALF_UP).min(BigDecimal.ONE);

        // Component scores (0..1 each)
        BigDecimal salesScore = normSales;
        BigDecimal txScore = normTx;
        BigDecimal expenseScore = BigDecimal.ONE.subtract(expenseRatio).max(BigDecimal.ZERO);
        BigDecimal loanScore = BigDecimal.ONE.subtract(loanBurden).max(BigDecimal.ZERO);

        // Weighted raw score (0..1)
        BigDecimal rawScore = salesScore.multiply(WEIGHT_SALES)
                .add(txScore.multiply(WEIGHT_TX))
                .add(expenseScore.multiply(WEIGHT_EXPENSE))
                .add(loanScore.multiply(WEIGHT_LOAN));

        BigDecimal score = rawScore.multiply(HUNDRED).setScale(2, RoundingMode.HALF_UP);

        BigDecimal loanLimit = monthlySales.multiply(LOAN_MULTIPLIER)
                .multiply(rawScore)
                .setScale(2, RoundingMode.HALF_UP);

        // Breakdown: each component's contribution to the final 0–100 score
        Map<String, BigDecimal> breakdown = Map.of(
                "sales", salesScore.multiply(WEIGHT_SALES).multiply(HUNDRED).setScale(2, RoundingMode.HALF_UP),
                "transactions", txScore.multiply(WEIGHT_TX).multiply(HUNDRED).setScale(2, RoundingMode.HALF_UP),
                "expenses", expenseScore.multiply(WEIGHT_EXPENSE).multiply(HUNDRED).setScale(2, RoundingMode.HALF_UP),
                "loans", loanScore.multiply(WEIGHT_LOAN).multiply(HUNDRED).setScale(2, RoundingMode.HALF_UP)
        );

        return new ScoreResult(score, loanLimit, breakdown);
    }

    private Mono<UUID> resolveBusinessId(UUID userId) {
        return userRepository.findById(userId)
                .switchIfEmpty(Mono.error(new CustomException("User not found")))
                .flatMap(user -> Mono.justOrEmpty(user.getCurrentBusinessId())
                        .switchIfEmpty(Mono.error(new CustomException("No current business set"))));
    }

    private Mono<Aggregates> fetchAggregates(Collection<UUID> userIds, UUID businessId,
                                              LocalDateTime start, LocalDateTime end) {
        if (userIds.isEmpty()) {
            return Mono.just(new Aggregates(BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO));
        }

        Mono<BigDecimal> salesMono = salesRepository
                .sumCompletedTotalByUserIdsAndDateRange(userIds, start, end)
                .defaultIfEmpty(BigDecimal.ZERO);

        Mono<BigDecimal> txMono = transactionRepository
                .sumCompletedAmountByBusinessIdAndDateRange(businessId, start, end)
                .defaultIfEmpty(BigDecimal.ZERO);

        Mono<BigDecimal> expenseMono = expenseRepository
                .sumCompletedExpenseAmountByBusinessIdAndDateRange(businessId, start, end)
                .defaultIfEmpty(BigDecimal.ZERO);

        Mono<BigDecimal> otherLoanMono = loanRepository
                .sumLoanBalanceByUserIds(userIds)
                .defaultIfEmpty(BigDecimal.ZERO);

        Mono<BigDecimal> systemLoanMono = systemLoanRepository
                .sumLoanBalanceByBusinessId(businessId)
                .defaultIfEmpty(BigDecimal.ZERO);

        return Mono.zip(salesMono, txMono, expenseMono, otherLoanMono, systemLoanMono)
                .map(t -> new Aggregates(t.getT1(), t.getT2(), t.getT3(), t.getT4().add(t.getT5())));
    }

    private BusinessScoreResponse buildResponse(UUID businessId, Aggregates agg,
                                                 int periodMonths, LocalDateTime start, LocalDateTime end) {
        ScoreResult result = score(agg.salesTotal, agg.transactionsSum, agg.expenses, agg.otherLoansTotal, periodMonths);

        log.info("Business {} scored {} with loan limit {}", businessId, result.score(), result.loanLimit());

        return BusinessScoreResponse.builder()
                .businessId(businessId)
                .score(result.score())
                .loanLimit(result.loanLimit())
                .salesTotal(agg.salesTotal)
                .transactionsSum(agg.transactionsSum)
                .expenses(agg.expenses)
                .otherLoansTotal(agg.otherLoansTotal)
                .breakdown(result.breakdown())
                .periodMonths(periodMonths)
                .periodStart(start)
                .periodEnd(end)
                .build();
    }

    public record ScoreResult(BigDecimal score, BigDecimal loanLimit, Map<String, BigDecimal> breakdown) {}

    private record Aggregates(
            BigDecimal salesTotal,
            BigDecimal transactionsSum,
            BigDecimal expenses,
            BigDecimal otherLoansTotal
    ) {}
}
