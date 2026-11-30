package com.mpesa.africa.biashara.book.config;

import com.mpesa.africa.biashara.book.model.entity.FinancialInstitution;
import com.mpesa.africa.biashara.book.model.entity.User;
import com.mpesa.africa.biashara.book.model.enums.InstitutionType;
import com.mpesa.africa.biashara.book.model.enums.UserType;
import com.mpesa.africa.biashara.book.repository.FinancialInstitutionRepository;
import com.mpesa.africa.biashara.book.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.util.List;

/**
 * Seeds demo financial institutions and one lender login (phone + PIN) for each.
 * Lenders cannot self-register; this is the only way FI accounts are created for now.
 */
@Slf4j
@Component
@Order(5)
@RequiredArgsConstructor
public class FinancialInstitutionSeeder implements ApplicationRunner {

    private static final List<SeedInstitution> INSTITUTIONS = List.of(
            new SeedInstitution(
                    "Equity Bank",
                    InstitutionType.bank,
                    "https://upload.wikimedia.org/wikipedia/en/8/8a/Equity_Bank_Logo.png",
                    "equity_lender",
                    "0700000001",
                    "1234"
            ),
            new SeedInstitution(
                    "Kenya Women SACCO",
                    InstitutionType.sacco,
                    null,
                    "kwsacco_lender",
                    "0700000002",
                    "1234"
            )
    );

    private final FinancialInstitutionRepository financialInstitutionRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(ApplicationArguments args) {
        Flux.fromIterable(INSTITUTIONS)
                .concatMap(this::seedInstitution)
                .then()
                .doOnSuccess(ignored -> log.info("Financial institution seed completed"))
                .doOnError(error -> log.error("Financial institution seed failed", error))
                .block();
    }

    private Mono<User> seedInstitution(SeedInstitution seed) {
        return financialInstitutionRepository.findByName(seed.name())
                .switchIfEmpty(Mono.defer(() -> financialInstitutionRepository.save(FinancialInstitution.builder()
                        .name(seed.name())
                        .institutionType(seed.institutionType())
                        .logoUrl(seed.logoUrl())
                        .build())))
                .flatMap(institution -> userRepository.findByPhoneNumber(seed.phoneNumber())
                        .switchIfEmpty(Mono.defer(() -> userRepository.save(User.builder()
                                .username(seed.username())
                                .phoneCode("+254")
                                .phoneNumber(seed.phoneNumber())
                                .pinHash(passwordEncoder.encode(seed.pin()))
                                .userType(UserType.FINANCIAL_INSTITUTION)
                                .financialInstitutionId(institution.getId())
                                .build()))));
    }

    private record SeedInstitution(
            String name,
            InstitutionType institutionType,
            String logoUrl,
            String username,
            String phoneNumber,
            String pin
    ) {
    }
}
