package com.mpesa.africa.biashara.book.service;

import com.mpesa.africa.biashara.book.exception.CustomException;
import com.mpesa.africa.biashara.book.exception.ForbiddenException;
import com.mpesa.africa.biashara.book.exception.NotFoundException;
import com.mpesa.africa.biashara.book.model.dto.request.LendingProductRequest;
import com.mpesa.africa.biashara.book.model.dto.response.LendingProductResponse;
import com.mpesa.africa.biashara.book.model.entity.LendingProduct;
import com.mpesa.africa.biashara.book.repository.FinancialInstitutionRepository;
import com.mpesa.africa.biashara.book.repository.LendingProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

/** Lender-side management of a financial institution's lending products (rates, limits, tenors). */
@Service
@RequiredArgsConstructor
public class LendingProductService {

    private final LendingProductRepository lendingProductRepository;
    private final FinancialInstitutionRepository financialInstitutionRepository;
    private final LoanApplicationService loanApplicationService;

    public Mono<List<LendingProductResponse>> listForLender(UUID lenderUserId) {
        return loanApplicationService.lenderInstitutionId(lenderUserId).flatMap(fiId -> Mono.zip(
                lendingProductRepository.findByFinancialInstitutionId(fiId).collectList(),
                financialInstitutionRepository.findById(fiId)
        ).map(t -> t.getT1().stream()
                .map(product -> LoanApplicationService.toProductResponse(product, t.getT2()))
                .toList()));
    }

    public Mono<LendingProductResponse> create(UUID lenderUserId, LendingProductRequest request) {
        return validate(request)
                .then(loanApplicationService.lenderInstitutionId(lenderUserId))
                .flatMap(fiId -> {
                    LendingProduct product = LendingProduct.builder().financialInstitutionId(fiId).build();
                    apply(product, request);
                    if (request.getIsActive() == null) {
                        product.setIsActive(true);
                    }
                    return lendingProductRepository.save(product);
                })
                .flatMap(this::toResponse);
    }

    public Mono<LendingProductResponse> update(UUID lenderUserId, UUID productId, LendingProductRequest request) {
        return validate(request)
                .then(ownProduct(lenderUserId, productId))
                .flatMap(product -> {
                    apply(product, request);
                    return lendingProductRepository.save(product);
                })
                .flatMap(this::toResponse);
    }

    public Mono<LendingProductResponse> setActive(UUID lenderUserId, UUID productId, boolean active) {
        return ownProduct(lenderUserId, productId)
                .flatMap(product -> {
                    product.setIsActive(active);
                    return lendingProductRepository.save(product);
                })
                .flatMap(this::toResponse);
    }

    private Mono<LendingProduct> ownProduct(UUID lenderUserId, UUID productId) {
        return loanApplicationService.lenderInstitutionId(lenderUserId)
                .flatMap(fiId -> lendingProductRepository.findById(productId)
                        .switchIfEmpty(Mono.error(new NotFoundException("Lending product not found")))
                        .flatMap(product -> fiId.equals(product.getFinancialInstitutionId())
                                ? Mono.just(product)
                                : Mono.error(new ForbiddenException("This product belongs to another institution"))));
    }

    private static Mono<Void> validate(LendingProductRequest request) {
        if (request.getMaxAmount().compareTo(request.getMinAmount()) < 0) {
            return Mono.error(new CustomException("Maximum amount must be greater than or equal to the minimum amount"));
        }
        if (request.getMaxTenorMonths() < request.getMinTenorMonths()) {
            return Mono.error(new CustomException("Maximum tenor must be greater than or equal to the minimum tenor"));
        }
        return Mono.empty();
    }

    private static void apply(LendingProduct product, LendingProductRequest request) {
        product.setName(request.getName().trim());
        product.setDescription(request.getDescription() == null || request.getDescription().isBlank()
                ? null : request.getDescription().trim());
        product.setInterestRate(request.getInterestRate());
        product.setMinAmount(request.getMinAmount());
        product.setMaxAmount(request.getMaxAmount());
        product.setMinTenorMonths(request.getMinTenorMonths());
        product.setMaxTenorMonths(request.getMaxTenorMonths());
        product.setMinHealthScore(request.getMinHealthScore() != null ? request.getMinHealthScore() : BigDecimal.ZERO);
        if (request.getIsActive() != null) {
            product.setIsActive(request.getIsActive());
        }
    }

    private Mono<LendingProductResponse> toResponse(LendingProduct product) {
        return financialInstitutionRepository.findById(product.getFinancialInstitutionId())
                .map(fi -> LoanApplicationService.toProductResponse(product, fi))
                .defaultIfEmpty(LoanApplicationService.toProductResponse(product, null));
    }
}
