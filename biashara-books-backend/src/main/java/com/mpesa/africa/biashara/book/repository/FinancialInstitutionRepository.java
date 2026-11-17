package com.mpesa.africa.biashara.book.repository;

import com.mpesa.africa.biashara.book.model.entity.FinancialInstitution;
import org.springframework.data.r2dbc.repository.Query;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import org.springframework.stereotype.Repository;
import reactor.core.publisher.Mono;

import java.util.UUID;

@Repository
public interface FinancialInstitutionRepository extends ReactiveCrudRepository<FinancialInstitution, UUID> {

    @Query("SELECT * FROM financial_institutions WHERE name = $1")
    Mono<FinancialInstitution> findByName(String name);
}
