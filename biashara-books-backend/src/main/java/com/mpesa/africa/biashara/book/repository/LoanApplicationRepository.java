package com.mpesa.africa.biashara.book.repository;

import com.mpesa.africa.biashara.book.model.entity.LoanApplication;
import org.springframework.data.r2dbc.repository.Query;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.util.UUID;

@Repository
public interface LoanApplicationRepository extends ReactiveCrudRepository<LoanApplication, UUID> {

    @Query("SELECT * FROM loan_applications WHERE business_id = $1 ORDER BY created_at DESC")
    Flux<LoanApplication> findByBusinessId(UUID businessId);

    @Query("SELECT * FROM loan_applications WHERE business_id = $1 AND status = $2 ORDER BY created_at DESC")
    Flux<LoanApplication> findByBusinessIdAndStatus(UUID businessId, String status);

    @Query("SELECT * FROM loan_applications WHERE financial_institution_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3")
    Flux<LoanApplication> findByFinancialInstitutionId(UUID financialInstitutionId, int limit, long offset);

    @Query("SELECT COUNT(*) FROM loan_applications WHERE financial_institution_id = $1")
    Mono<Long> countByFinancialInstitutionId(UUID financialInstitutionId);

    @Query("SELECT * FROM loan_applications WHERE financial_institution_id = $1 AND status = $2 ORDER BY created_at DESC LIMIT $3 OFFSET $4")
    Flux<LoanApplication> findByFinancialInstitutionIdAndStatus(UUID financialInstitutionId, String status, int limit, long offset);

    @Query("SELECT COUNT(*) FROM loan_applications WHERE financial_institution_id = $1 AND status = $2")
    Mono<Long> countByFinancialInstitutionIdAndStatus(UUID financialInstitutionId, String status);

    @Query("SELECT * FROM loan_applications WHERE business_id = $1 AND financial_institution_id = $2 ORDER BY created_at DESC")
    Flux<LoanApplication> findByBusinessIdAndFinancialInstitutionId(UUID businessId, UUID financialInstitutionId);

    @Query("SELECT EXISTS(SELECT 1 FROM loan_applications WHERE business_id = $1 AND financial_institution_id = $2 AND consent_given = TRUE)")
    Mono<Boolean> existsConsentedByBusinessIdAndFinancialInstitutionId(UUID businessId, UUID financialInstitutionId);

    @Query("SELECT EXISTS(SELECT 1 FROM loan_applications WHERE business_id = $1 AND lending_product_id = $2 AND status IN ('PENDING', 'MODIFICATION_REQUESTED'))")
    Mono<Boolean> existsOpenByBusinessIdAndLendingProductId(UUID businessId, UUID lendingProductId);

    /** Latest application per business for an institution, used for the lender's business list. */
    @Query("SELECT DISTINCT ON (business_id) * FROM loan_applications WHERE financial_institution_id = $1 ORDER BY business_id, created_at DESC")
    Flux<LoanApplication> findLatestPerBusinessByFinancialInstitutionId(UUID financialInstitutionId);

    @Query("SELECT COUNT(*) FROM loan_applications WHERE business_id = $1 AND financial_institution_id = $2")
    Mono<Long> countByBusinessIdAndFinancialInstitutionId(UUID businessId, UUID financialInstitutionId);
}
