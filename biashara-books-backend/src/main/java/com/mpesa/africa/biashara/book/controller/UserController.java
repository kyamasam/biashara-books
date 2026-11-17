package com.mpesa.africa.biashara.book.controller;

import com.mpesa.africa.biashara.book.config.JwtAuthenticationToken;
import com.mpesa.africa.biashara.book.exception.ForbiddenException;
import com.mpesa.africa.biashara.book.model.dto.request.SetCurrentBusinessRequest;
import com.mpesa.africa.biashara.book.model.dto.response.ApiResponse;
import com.mpesa.africa.biashara.book.model.dto.response.UserResponse;
import com.mpesa.africa.biashara.book.model.entity.User;
import com.mpesa.africa.biashara.book.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.ReactiveSecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

import java.util.UUID;

@Slf4j
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public Mono<ApiResponse<UserResponse>> getCurrentUser() {
        return getCurrentUserId().flatMap(userId -> {
            log.info("Fetching current user: {}", userId);
            return userService.getCurrentUserWithBusiness(userId);
        }).map(user -> ApiResponse.success(user, "User retrieved successfully"));
    }

    @GetMapping("/{id}")
    public Mono<ApiResponse<User>> getUserById(@PathVariable UUID id) {
        log.info("Fetching user: {}", id);
        return userService.getUserById(id)
                .flatMap(this::requireSelf)
                .map(user -> ApiResponse.success(user, "User retrieved successfully"));
    }

    @GetMapping("/username/{username}")
    public Mono<ApiResponse<User>> getUserByUsername(@PathVariable String username) {
        log.info("Fetching user by username: {}", username);
        return userService.getUserByUsername(username)
                .flatMap(this::requireSelf)
                .map(user -> ApiResponse.success(user, "User retrieved successfully"));
    }

    @GetMapping("/email/{email}")
    public Mono<ApiResponse<User>> getUserByEmail(@PathVariable String email) {
        log.info("Fetching user by email: {}", email);
        return userService.getUserByEmail(email)
                .flatMap(this::requireSelf)
                .map(user -> ApiResponse.success(user, "User retrieved successfully"));
    }

    @PutMapping("/me/current-business")
    public Mono<ApiResponse<User>> setCurrentBusiness(@Valid @RequestBody SetCurrentBusinessRequest request) {
        return getCurrentUserId().flatMap(userId -> {
            log.info("Setting current business {} for user: {}", request.getBusinessId(), userId);
            return userService.setCurrentBusiness(userId, request.getBusinessId());
        }).map(user -> ApiResponse.success(user, "Current business updated successfully"));
    }

    private Mono<User> requireSelf(User user) {
        return getCurrentUserId()
                .filter(userId -> userId.equals(user.getId()))
                .switchIfEmpty(Mono.error(new ForbiddenException("You can only access your own account")))
                .thenReturn(user);
    }

    private Mono<UUID> getCurrentUserId() {
        return ReactiveSecurityContextHolder.getContext()
                .map(ctx -> (JwtAuthenticationToken) ctx.getAuthentication())
                .map(JwtAuthenticationToken::getUserId);
    }
}
