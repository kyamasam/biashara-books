package com.mpesa.africa.biashara.book.service;

import com.mpesa.africa.biashara.book.exception.CustomException;
import com.mpesa.africa.biashara.book.model.dto.response.UserResponse;
import com.mpesa.africa.biashara.book.model.entity.Business;
import com.mpesa.africa.biashara.book.model.entity.FinancialInstitution;
import com.mpesa.africa.biashara.book.model.entity.User;
import com.mpesa.africa.biashara.book.repository.BusinessRepository;
import com.mpesa.africa.biashara.book.repository.FinancialInstitutionRepository;
import com.mpesa.africa.biashara.book.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;

import java.util.Optional;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final BusinessRepository businessRepository;
    private final FinancialInstitutionRepository financialInstitutionRepository;
    private final PasswordEncoder passwordEncoder;

    public Mono<User> getUserById(UUID id) {
        return userRepository.findById(id)
                .switchIfEmpty(Mono.error(new CustomException("User not found")));
    }

    public Mono<UserResponse> getCurrentUserWithBusiness(UUID id) {
        return getUserById(id)
                .flatMap(user -> {
                    Mono<Optional<Business>> business = Mono.justOrEmpty(user.getCurrentBusinessId())
                            .flatMap(businessRepository::findById)
                            .filter(b -> b.getUserId().equals(user.getId()))
                            .map(Optional::of)
                            .defaultIfEmpty(Optional.empty());
                    Mono<Optional<FinancialInstitution>> institution = Mono.justOrEmpty(user.getFinancialInstitutionId())
                            .flatMap(financialInstitutionRepository::findById)
                            .map(Optional::of)
                            .defaultIfEmpty(Optional.empty());
                    return Mono.zip(business, institution)
                            .map(tuple -> UserResponse.from(user, tuple.getT1().orElse(null), tuple.getT2().orElse(null)));
                });
    }

    public Mono<User> getUserByUsername(String username) {
        return userRepository.findByUsername(username)
                .switchIfEmpty(Mono.error(new CustomException("User not found")));
    }

    public Mono<User> getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .switchIfEmpty(Mono.error(new CustomException("User not found")));
    }

    public Mono<Boolean> existsByUsername(String username) {
        return userRepository.existsByUsername(username);
    }

    public Mono<Boolean> existsByEmail(String email) {
        return userRepository.existsByEmail(email);
    }

    public Mono<User> setCurrentBusiness(UUID userId, UUID businessId) {
        return businessRepository.findById(businessId)
                .filter(business -> business.getUserId().equals(userId))
                .switchIfEmpty(Mono.error(new CustomException("Business not found or access denied")))
                .then(userRepository.findById(userId))
                .switchIfEmpty(Mono.error(new CustomException("User not found")))
                .flatMap(user -> {
                    user.setCurrentBusinessId(businessId);
                    return userRepository.save(user);
                });
    }
}
