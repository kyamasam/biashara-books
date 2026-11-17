package com.mpesa.africa.biashara.book.config;

import com.mpesa.africa.biashara.book.model.enums.UserType;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;

import java.util.Collection;
import java.util.UUID;

public class JwtAuthenticationToken extends AbstractAuthenticationToken {
    private final UUID userId;
    private final String username;
    private final String token;
    private final UserType userType;

    public JwtAuthenticationToken(UUID userId, String username, String token, UserType userType, Collection<? extends GrantedAuthority> authorities) {
        super(authorities);
        this.userId = userId;
        this.username = username;
        this.token = token;
        this.userType = userType;
        setAuthenticated(true);
    }

    @Override
    public Object getCredentials() {
        return token;
    }

    @Override
    public Object getPrincipal() {
        return username;
    }

    public UUID getUserId() {
        return userId;
    }

    public UserType getUserType() {
        return userType;
    }
}