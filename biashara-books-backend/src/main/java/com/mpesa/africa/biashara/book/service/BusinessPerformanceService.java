package com.mpesa.africa.biashara.book.service;

import com.mpesa.africa.biashara.book.model.dto.response.MonthlyAmount;
import com.mpesa.africa.biashara.book.model.dto.response.MonthlyPerformancePoint;
import com.mpesa.africa.biashara.book.repository.ExpenseRepository;
import com.mpesa.africa.biashara.book.repository.LoanRepository;
import com.mpesa.africa.biashara.book.repository.SalesRepository;
import com.mpesa.africa.biashara.book.repository.SystemLoanRepository;
import com.mpesa.africa.biashara.book.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Month-by-month business performance (sales, expenses, profit, transaction volume and score).
 */
@Service
@RequiredArgsConstructor
public class BusinessPerformanceService {

    private final SalesRepository salesRepository;
    private final ExpenseRepository expenseRepository;
    private final TransactionRepository transactionRepository;
    private final LoanRepository loanRepository;
    private final SystemLoanRepository systemLoanRepository;
    private final BusinessScoreService businessScoreService;

    public Mono<List<MonthlyPerformancePoint>> monthly(UUID businessId, int months) {
        YearMonth currentMonth = YearMonth.now();
        YearMonth firstMonth = currentMonth.minusMonths(months - 1L);
        LocalDateTime start = firstMonth.atDay(1).atStartOfDay();

        return businessScoreService.findMemberUserIds(businessId).flatMap(userIds -> {
            Mono<Map<YearMonth, BigDecimal>> salesMono = userIds.isEmpty()
                    ? Mono.just(Map.of())
                    : toMonthMap(salesRepository.sumCompletedByUserIdsGroupedByMonth(userIds, start));
            Mono<Map<YearMonth, BigDecimal>> expensesMono =
                    toMonthMap(expenseRepository.sumCompletedByBusinessIdGroupedByMonth(businessId, start));
            Mono<Map<YearMonth, BigDecimal>> txMono =
                    toMonthMap(transactionRepository.sumCompletedAmountByBusinessIdGroupedByMonth(businessId, start));
            Mono<BigDecimal> otherLoansMono = userIds.isEmpty()
                    ? Mono.just(BigDecimal.ZERO)
                    : loanRepository.sumLoanBalanceByUserIds(userIds).defaultIfEmpty(BigDecimal.ZERO);
            Mono<BigDecimal> systemLoansMono = systemLoanRepository.sumLoanBalanceByBusinessId(businessId)
                    .defaultIfEmpty(BigDecimal.ZERO);

            return Mono.zip(salesMono, expensesMono, txMono, otherLoansMono, systemLoansMono).map(t -> {
                BigDecimal loans = t.getT4().add(t.getT5());
                List<MonthlyPerformancePoint> points = new ArrayList<>(months);
                for (YearMonth month = firstMonth; !month.isAfter(currentMonth); month = month.plusMonths(1)) {
                    BigDecimal sales = t.getT1().getOrDefault(month, BigDecimal.ZERO);
                    BigDecimal expenses = t.getT2().getOrDefault(month, BigDecimal.ZERO);
                    BigDecimal tx = t.getT3().getOrDefault(month, BigDecimal.ZERO);
                    points.add(MonthlyPerformancePoint.builder()
                            .month(month.toString())
                            .sales(sales)
                            .expenses(expenses)
                            .profit(sales.subtract(expenses))
                            .transactions(tx)
                            .score(businessScoreService.score(sales, tx, expenses, loans, 1).score())
                            .build());
                }
                return points;
            });
        });
    }

    private Mono<Map<YearMonth, BigDecimal>> toMonthMap(Flux<MonthlyAmount> rows) {
        return rows.collectList().map(list -> list.stream().collect(Collectors.toMap(
                row -> YearMonth.from(row.getMonth()),
                MonthlyAmount::getTotal,
                BigDecimal::add)));
    }
}
