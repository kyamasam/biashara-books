package com.mpesa.africa.biashara.book.util;

import com.mpesa.africa.biashara.book.config.JwtAuthenticationToken;
import com.mpesa.africa.biashara.book.model.enums.UserType;
import org.springframework.security.core.context.ReactiveSecurityContextHolder;
import reactor.core.publisher.Mono;

import java.util.UUID;

public final class SecurityUtils {

    private SecurityUtils() {
    }

    public static Mono<JwtAuthenticationToken> currentAuthentication() {
        return ReactiveSecurityContextHolder.getContext()
                .map(ctx -> (JwtAuthenticationToken) ctx.getAuthentication());
    }

    public static Mono<UUID> currentUserId() {
        return currentAuthentication().map(JwtAuthenticationToken::getUserId);
    }

    public static Mono<UserType> currentUserType() {
        return currentAuthentication().map(JwtAuthenticationToken::getUserType);
    }
}
