package com.mpesa.africa.biashara.book.repository;

import com.mpesa.africa.biashara.book.model.entity.LendingProduct;
import org.springframework.data.r2dbc.repository.Query;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;
import reactor.core.publisher.Flux;

import java.util.UUID;

@Repository
public interface LendingProductRepository extends ReactiveCrudRepository<LendingProduct, UUID> {

    @Query("SELECT * FROM lending_products WHERE financial_institution_id = $1 ORDER BY created_at DESC")
    Flux<LendingProduct> findByFinancialInstitutionId(UUID financialInstitutionId);

    @Query("SELECT * FROM lending_products WHERE is_active = TRUE ORDER BY interest_rate ASC, created_at DESC")
    Flux<LendingProduct> findAllActive();
}
