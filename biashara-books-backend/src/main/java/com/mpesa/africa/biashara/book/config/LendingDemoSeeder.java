package com.mpesa.africa.biashara.book.config;

import com.mpesa.africa.biashara.book.model.entity.Business;
import com.mpesa.africa.biashara.book.model.entity.BusinessUser;
import com.mpesa.africa.biashara.book.model.entity.Expense;
import com.mpesa.africa.biashara.book.model.entity.ExpenseType;
import com.mpesa.africa.biashara.book.model.entity.FinancialInstitution;
import com.mpesa.africa.biashara.book.model.entity.LendingProduct;
import com.mpesa.africa.biashara.book.model.entity.LoanApplication;
import com.mpesa.africa.biashara.book.model.entity.OtherLoan;
import com.mpesa.africa.biashara.book.model.entity.Sales;
import com.mpesa.africa.biashara.book.model.entity.Transaction;
import com.mpesa.africa.biashara.book.model.entity.User;
import com.mpesa.africa.biashara.book.model.dto.response.BusinessScoreResponse;
import com.mpesa.africa.biashara.book.model.enums.BusinessUserRole;
import com.mpesa.africa.biashara.book.model.enums.ExpensePaymentMethod;
import com.mpesa.africa.biashara.book.model.enums.ExpenseStatus;
import com.mpesa.africa.biashara.book.model.enums.InstitutionType;
import com.mpesa.africa.biashara.book.model.enums.LoanApplicationStatus;
import com.mpesa.africa.biashara.book.model.enums.PaymentChannel;
import com.mpesa.africa.biashara.book.model.enums.SalePaymentMethod;
import com.mpesa.africa.biashara.book.model.enums.SaleStatus;
import com.mpesa.africa.biashara.book.model.enums.TransactionMethod;
import com.mpesa.africa.biashara.book.model.enums.TransactionPurpose;
import com.mpesa.africa.biashara.book.model.enums.TransactionStatus;
import com.mpesa.africa.biashara.book.model.enums.TransactionType;
import com.mpesa.africa.biashara.book.repository.BusinessRepository;
import com.mpesa.africa.biashara.book.repository.BusinessUserRepository;
import com.mpesa.africa.biashara.book.repository.ExpenseRepository;
import com.mpesa.africa.biashara.book.repository.ExpenseTypeRepository;
import com.mpesa.africa.biashara.book.repository.FinancialInstitutionRepository;
import com.mpesa.africa.biashara.book.repository.LendingProductRepository;
import com.mpesa.africa.biashara.book.repository.LoanApplicationRepository;
import com.mpesa.africa.biashara.book.repository.LoanRepository;
import com.mpesa.africa.biashara.book.repository.SalesRepository;
import com.mpesa.africa.biashara.book.repository.TransactionRepository;
import com.mpesa.africa.biashara.book.repository.UserRepository;
import com.mpesa.africa.biashara.book.service.BusinessScoreService;
import com.mpesa.africa.biashara.book.service.LoanApplicationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Development-only demo data for the lender portal: lending products for the seeded institutions, three
 * merchant businesses with 12 months of books (growing, steady and declining), declared loans, and loan
 * applications to the lenders in a mix of statuses. Idempotent: a merchant is skipped if its phone exists.
 */
@Slf4j
@Component
@Profile("development")
@Order(50)
@RequiredArgsConstructor
public class LendingDemoSeeder implements ApplicationRunner {

    private static final String EQUITY = "Equity Bank";
    private static final String KW_SACCO = "Kenya Women SACCO";
    private static final String DEMO_PIN = "1234";
    private static final int MONTHS = 12;

    private static final List<SeedProduct> PRODUCTS = List.of(
            new SeedProduct(EQUITY, "Biashara Working Capital", "Short-term working capital for growing SMEs.",
                    "10.80", "20000", "1000000", 3, 12, "40"),
            new SeedProduct(EQUITY, "Stock Financing", "Finance stock purchases and repay from sales.",
                    "12.50", "10000", "500000", 1, 6, "30"),
            new SeedProduct(KW_SACCO, "Mama Biashara Loan", "Flexible loan for women-run micro businesses.",
                    "9.50", "5000", "300000", 3, 12, "25"),
            new SeedProduct(KW_SACCO, "Jijenge Asset Loan", "Buy equipment and assets for your business.",
                    "11.00", "50000", "800000", 6, 24, "45")
    );

    private static final List<String> EXPENSE_TYPES = List.of("Stock purchase", "Rent", "Salaries", "Utilities", "Transport");

    private static final List<SeedMerchant> MERCHANTS = List.of(
            new SeedMerchant("mama_njeri", "0711000001", "Mama Njeri Groceries", "600100",
                    Trend.GROWING, 60000, 0.55,
                    List.of(new SeedOtherLoan("M-Shwari", InstitutionType.loan_apps, "15000", "2500", 6)),
                    List.of(
                            new SeedApplication(EQUITY, "Biashara Working Capital", "150000", 6, "Stock purchase",
                                    LoanApplicationStatus.PENDING, 2, null, null),
                            new SeedApplication(KW_SACCO, "Mama Biashara Loan", "60000", 3, "Business expansion",
                                    LoanApplicationStatus.PENDING, 1, null, null))),
            new SeedMerchant("otieno_hardware", "0711000002", "Otieno Hardware & Supplies", "600200",
                    Trend.STEADY, 150000, 0.62,
                    List.of(
                            new SeedOtherLoan("Tala", InstitutionType.loan_apps, "20000", "4000", 5),
                            new SeedOtherLoan("Umoja Chama", InstitutionType.chama, "40000", "5000", 8)),
                    List.of(
                            new SeedApplication(EQUITY, "Biashara Working Capital", "400000", 12, "Business expansion",
                                    LoanApplicationStatus.PENDING, 3, null, null),
                            new SeedApplication(KW_SACCO, "Jijenge Asset Loan", "250000", 12, "Equipment purchase",
                                    LoanApplicationStatus.APPROVED, 9, "Approved at a slightly lower amount.",
                                    new Offer("220000", 12, "11.00")))),
            new SeedMerchant("wanjiku_salon", "0711000003", "Wanjiku Salon & Spa", "600300",
                    Trend.DECLINING, 120000, 0.72,
                    List.of(
                            new SeedOtherLoan("Branch", InstitutionType.loan_apps, "35000", "6000", 6),
                            new SeedOtherLoan("Faulu Microfinance", InstitutionType.bank, "150000", "12500", 14)),
                    List.of(
                            new SeedApplication(EQUITY, "Stock Financing", "200000", 6, "Emergency cash flow",
                                    LoanApplicationStatus.DENIED, 20,
                                    "Revenue has declined for six consecutive months and expenses exceed 90% of sales.", null),
                            new SeedApplication(EQUITY, "Biashara Working Capital", "120000", 6, "Pay suppliers",
                                    LoanApplicationStatus.PENDING, 1, null, null),
                            new SeedApplication(KW_SACCO, "Mama Biashara Loan", "80000", 6, "Pay suppliers",
                                    LoanApplicationStatus.MODIFICATION_REQUESTED, 4,
                                    "Please reduce the amount to KES 50,000 given current repayments.", null)))
    );

    private final FinancialInstitutionRepository financialInstitutionRepository;
    private final LendingProductRepository lendingProductRepository;
    private final UserRepository userRepository;
    private final BusinessRepository businessRepository;
    private final BusinessUserRepository businessUserRepository;
    private final SalesRepository salesRepository;
    private final TransactionRepository transactionRepository;
    private final ExpenseRepository expenseRepository;
    private final ExpenseTypeRepository expenseTypeRepository;
    private final LoanRepository loanRepository;
    private final LoanApplicationRepository loanApplicationRepository;
    private final BusinessScoreService businessScoreService;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(ApplicationArguments args) {
        try {
            Map<String, FinancialInstitution> institutions = financialInstitutionRepository.findAll()
                    .collectMap(FinancialInstitution::getName).block();
            if (institutions == null || !institutions.containsKey(EQUITY) || !institutions.containsKey(KW_SACCO)) {
                log.warn("Lending demo seed skipped: seeded financial institutions not found");
                return;
            }
            Map<String, LendingProduct> products = seedProducts(institutions);
            Map<String, UUID> expenseTypes = seedExpenseTypes();
            for (SeedMerchant merchant : MERCHANTS) {
                seedMerchant(merchant, institutions, products, expenseTypes);
            }
            log.info("Lending demo seed completed");
        } catch (RuntimeException e) {
            log.error("Lending demo seed failed", e);
        }
    }

    private Map<String, LendingProduct> seedProducts(Map<String, FinancialInstitution> institutions) {
        for (SeedProduct seed : PRODUCTS) {
            UUID fiId = institutions.get(seed.institution()).getId();
            boolean exists = Boolean.TRUE.equals(lendingProductRepository.findByFinancialInstitutionId(fiId)
                    .any(p -> p.getName().equals(seed.name())).block());
            if (!exists) {
                lendingProductRepository.save(LendingProduct.builder()
                        .financialInstitutionId(fiId)
                        .name(seed.name())
                        .description(seed.description())
                        .interestRate(new BigDecimal(seed.rate()))
                        .minAmount(new BigDecimal(seed.minAmount()))
                        .maxAmount(new BigDecimal(seed.maxAmount()))
                        .minTenorMonths(seed.minTenor())
                        .maxTenorMonths(seed.maxTenor())
                        .minHealthScore(new BigDecimal(seed.minScore()))
                        .isActive(true)
                        .build()).block();
            }
        }
        Map<UUID, String> fiNames = institutions.values().stream()
                .collect(Collectors.toMap(FinancialInstitution::getId, FinancialInstitution::getName));
        return lendingProductRepository.findAll()
                .collectMap(p -> key(fiNames.get(p.getFinancialInstitutionId()), p.getName()))
                .block();
    }

    private Map<String, UUID> seedExpenseTypes() {
        for (String name : EXPENSE_TYPES) {
            if (!Boolean.TRUE.equals(expenseTypeRepository.existsByName(name).block())) {
                expenseTypeRepository.save(ExpenseType.builder().name(name).build()).block();
            }
        }
        return expenseTypeRepository.findAll()
                .collectMap(ExpenseType::getName, ExpenseType::getId, java.util.HashMap::new)
                .block();
    }

    private void seedMerchant(SeedMerchant seed, Map<String, FinancialInstitution> institutions,
                              Map<String, LendingProduct> products, Map<String, UUID> expenseTypes) {
        if (Boolean.TRUE.equals(userRepository.existsByPhoneNumber(seed.phone()).block())) {
            return;
        }
        LocalDateTime createdAt = LocalDateTime.now().minusMonths(MONTHS + 2L);

        User user = userRepository.save(User.builder()
                .username(seed.username())
                .phoneCode("+254")
                .phoneNumber(seed.phone())
                .pinHash(passwordEncoder.encode(DEMO_PIN))
                .createdAt(createdAt)
                .updatedAt(createdAt)
                .build()).block();

        Business business = businessRepository.save(Business.builder()
                .name(seed.businessName())
                .userId(user.getId())
                .shortCode(seed.shortCode())
                .shortCodeType(PaymentChannel.till)
                .createdAt(createdAt)
                .updatedAt(createdAt)
                .build()).block();

        user.setCurrentBusinessId(business.getId());
        userRepository.save(user).block();

        businessUserRepository.save(BusinessUser.builder()
                .businessId(business.getId())
                .userId(user.getId())
                .role(BusinessUserRole.ADMIN)
                .createdAt(createdAt)
                .updatedAt(createdAt)
                .build()).block();

        seedBooks(seed, user.getId(), business.getId(), expenseTypes);

        for (SeedOtherLoan loan : seed.otherLoans()) {
            loanRepository.save(OtherLoan.builder()
                    .institutionName(loan.name())
                    .institutionType(loan.type())
                    .loanBalance(new BigDecimal(loan.balance()))
                    .monthlyRepaymentAmount(new BigDecimal(loan.monthly()))
                    .endDate(LocalDate.now().plusMonths(loan.monthsLeft()))
                    .userId(user.getId())
                    .build()).block();
        }

        BusinessScoreResponse score = businessScoreService
                .calculateForBusiness(business.getId(), LoanApplicationService.SCORE_PERIOD_MONTHS).block();

        for (SeedApplication app : seed.applications()) {
            FinancialInstitution fi = institutions.get(app.institution());
            LendingProduct product = products.get(key(app.institution(), app.product()));
            LocalDateTime appliedAt = LocalDateTime.now().minusDays(app.daysAgo());
            boolean decided = !app.status().isOpen() || app.status() == LoanApplicationStatus.MODIFICATION_REQUESTED;
            UUID lenderUserId = decided
                    ? userRepository.findAll().filter(u -> fi.getId().equals(u.getFinancialInstitutionId()))
                            .map(User::getId).next().block()
                    : null;

            loanApplicationRepository.save(LoanApplication.builder()
                    .businessId(business.getId())
                    .applicantUserId(user.getId())
                    .financialInstitutionId(fi.getId())
                    .lendingProductId(product.getId())
                    .amount(new BigDecimal(app.amount()))
                    .tenorMonths(app.tenor())
                    .purpose(app.purpose())
                    .status(app.status())
                    .consentGiven(true)
                    .consentGivenAt(appliedAt)
                    .scoreAtApplication(score.getScore())
                    .loanLimitAtApplication(score.getLoanLimit())
                    .decisionReason(app.status() == LoanApplicationStatus.APPROVED ? null : app.note())
                    .lenderNotes(app.status() == LoanApplicationStatus.APPROVED ? app.note() : null)
                    .offerAmount(app.offer() != null ? new BigDecimal(app.offer().amount()) : null)
                    .offerTenorMonths(app.offer() != null ? app.offer().tenor() : null)
                    .offerInterestRate(app.offer() != null ? new BigDecimal(app.offer().rate()) : null)
                    .decidedByUserId(lenderUserId)
                    .decidedAt(decided ? appliedAt.plusDays(1) : null)
                    .createdAt(appliedAt)
                    .updatedAt(decided ? appliedAt.plusDays(1) : appliedAt)
                    .build()).block();
        }
        log.info("Seeded demo merchant {} ({}) with score {}", seed.businessName(), seed.phone(), score.getScore());
    }

    /** Twelve months of sales (with their M-PESA/cash transactions) and tagged expenses. */
    private void seedBooks(SeedMerchant seed, UUID userId, UUID businessId, Map<String, UUID> expenseTypes) {
        Random random = new Random(seed.phone().hashCode());
        YearMonth current = YearMonth.now();
        LocalDate today = LocalDate.now();

        for (int i = 0; i < MONTHS; i++) {
            YearMonth month = current.minusMonths(MONTHS - 1L - i);
            int lastDay = month.equals(current) ? today.getDayOfMonth() : month.lengthOfMonth();
            double monthFraction = (double) lastDay / month.lengthOfMonth();
            double revenue = seed.trend().revenue(seed.baseRevenue(), i) * (0.94 + random.nextDouble() * 0.12) * monthFraction;
            double expenseRatio = seed.trend().expenseRatio(seed.expenseRatio(), i);

            int salesCount = 10;
            for (int s = 0; s < salesCount; s++) {
                BigDecimal amount = money(revenue / salesCount * (0.7 + random.nextDouble() * 0.6));
                LocalDateTime at = month.atDay(1 + random.nextInt(lastDay)).atTime(8 + random.nextInt(11), random.nextInt(60));
                boolean mpesa = random.nextDouble() < 0.75;

                Transaction tx = transactionRepository.save(Transaction.builder()
                        .transactionType(TransactionType.credit)
                        .transactionMethod(mpesa ? TransactionMethod.stk_push : TransactionMethod.cash)
                        .transactionPurpose(TransactionPurpose.sale_payment)
                        .transactionPurposeDetail("Sale")
                        .confirmationCode(mpesa ? confirmationCode(random) : null)
                        .transactionAmount(amount)
                        .paymentChannel(mpesa ? PaymentChannel.till : PaymentChannel.cash)
                        .receiverName(seed.businessName())
                        .receiverAccount(seed.shortCode())
                        .senderNumber(mpesa ? "07" + (10000000 + random.nextInt(89999999)) : null)
                        .senderName(mpesa ? CUSTOMERS[random.nextInt(CUSTOMERS.length)] : null)
                        .transactionStatus(TransactionStatus.success)
                        .userId(userId)
                        .businessId(businessId)
                        .createdAt(at)
                        .updatedAt(at)
                        .build()).block();

                salesRepository.save(Sales.builder()
                        .subTotal(amount)
                        .taxTotal(BigDecimal.ZERO)
                        .total(amount)
                        .amountPaid(amount)
                        .transactionId(tx.getId())
                        .userId(userId)
                        .paymentMethod(mpesa ? SalePaymentMethod.mpesa : SalePaymentMethod.cash)
                        .saleStatus(SaleStatus.completed)
                        .createdAt(at)
                        .updatedAt(at)
                        .build()).block();
            }

            double totalExpenses = revenue * expenseRatio;
            double[] split = {0.55, 0.20, 0.15, 0.06, 0.04};
            for (int e = 0; e < EXPENSE_TYPES.size(); e++) {
                BigDecimal amount = money(totalExpenses * split[e]);
                LocalDateTime at = month.atDay(1 + random.nextInt(lastDay)).atTime(9 + random.nextInt(8), random.nextInt(60));
                boolean mpesa = e != 4;

                Transaction tx = transactionRepository.save(Transaction.builder()
                        .transactionType(TransactionType.debit)
                        .transactionMethod(mpesa ? TransactionMethod.stk_push : TransactionMethod.cash)
                        .transactionPurpose(TransactionPurpose.expense_payment)
                        .transactionPurposeDetail(EXPENSE_TYPES.get(e))
                        .confirmationCode(mpesa ? confirmationCode(random) : null)
                        .transactionAmount(amount)
                        .paymentChannel(mpesa ? PaymentChannel.paybill : PaymentChannel.cash)
                        .receiverName(EXPENSE_PAYEES[e])
                        .senderName(seed.businessName())
                        .transactionStatus(TransactionStatus.success)
                        .userId(userId)
                        .businessId(businessId)
                        .createdAt(at)
                        .updatedAt(at)
                        .build()).block();

                expenseRepository.save(Expense.builder()
                        .expenseTypeId(expenseTypes.get(EXPENSE_TYPES.get(e)))
                        .expenseAmount(amount)
                        .transactionId(tx.getId())
                        .paymentMethod(mpesa ? ExpensePaymentMethod.mpesa : ExpensePaymentMethod.cash)
                        .expenseStatus(ExpenseStatus.completed)
                        .userId(userId)
                        .businessId(businessId)
                        .createdAt(at)
                        .updatedAt(at)
                        .build()).block();
            }
        }
    }

    private static final String[] CUSTOMERS = {
            "JOHN KAMAU", "MARY WAIRIMU", "PETER OCHIENG", "GRACE MUTHONI", "DAVID KIPROTICH",
            "FAITH ACHIENG", "JAMES MWANGI", "LUCY NJOKI", "BRIAN OTIENO", "ESTHER WANJIRU"
    };

    private static final String[] EXPENSE_PAYEES = {
            "Twiga Foods", "Landlord - Kamau Properties", "Staff Payroll", "Kenya Power", "Boda Rider"
    };

    private static String confirmationCode(Random random) {
        String chars = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789";
        StringBuilder sb = new StringBuilder("S");
        for (int i = 0; i < 9; i++) {
            sb.append(chars.charAt(random.nextInt(chars.length())));
        }
        return sb.toString();
    }

    private static BigDecimal money(double value) {
        return BigDecimal.valueOf(value).setScale(0, RoundingMode.HALF_UP).setScale(2, RoundingMode.UNNECESSARY);
    }

    private static String key(String institution, String product) {
        return institution + "|" + product;
    }

    private enum Trend {
        GROWING, STEADY, DECLINING;

        double revenue(double base, int monthIndex) {
            return switch (this) {
                case GROWING -> base * (1 + 0.08 * monthIndex);
                case STEADY -> base * (1 + 0.05 * Math.sin(monthIndex));
                case DECLINING -> base * (1 - 0.055 * monthIndex);
            };
        }

        double expenseRatio(double base, int monthIndex) {
            return switch (this) {
                case GROWING -> base - 0.01 * monthIndex;
                case STEADY -> base;
                case DECLINING -> Math.min(base + 0.02 * monthIndex, 0.97);
            };
        }
    }

    private record SeedProduct(String institution, String name, String description, String rate,
                               String minAmount, String maxAmount, int minTenor, int maxTenor, String minScore) {
    }

    private record SeedOtherLoan(String name, InstitutionType type, String balance, String monthly, int monthsLeft) {
    }

    private record Offer(String amount, int tenor, String rate) {
    }

    private record SeedApplication(String institution, String product, String amount, int tenor, String purpose,
                                   LoanApplicationStatus status, int daysAgo, String note, Offer offer) {
    }

    private record SeedMerchant(String username, String phone, String businessName, String shortCode,
                                Trend trend, double baseRevenue, double expenseRatio,
                                List<SeedOtherLoan> otherLoans, List<SeedApplication> applications) {
    }
}
