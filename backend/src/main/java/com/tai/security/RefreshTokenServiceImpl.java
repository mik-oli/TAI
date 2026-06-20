package com.tai.security;

import com.tai.model.entity.RefreshToken;
import com.tai.model.entity.User;
import com.tai.repository.RefreshTokenRepository;
import com.tai.repository.UserRepository;
import com.tai.exception.InvalidOperationException;
import com.tai.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class RefreshTokenServiceImpl implements RefreshTokenService {

    private final RefreshTokenRepository refreshTokenRepository;
    private final UserRepository userRepository;
    private final UserDetailsServiceImpl userDetailsService;
    private final JwtTokenProvider jwtTokenProvider;

    @Value("${jwt.refresh-token-expiration-ms}")
    private long refreshTokenExpirationMs;

    @Override
    @Transactional
    public RefreshToken create(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        RefreshToken token = RefreshToken.builder()
                .user(user)
                .token(UUID.randomUUID().toString())
                .expiresAt(Instant.now().plusMillis(refreshTokenExpirationMs))
                .revoked(false)
                .build();

        return refreshTokenRepository.save(token);
    }

    @Override
    @Transactional
    public String validateAndIssueAccessToken(String tokenValue) {
        RefreshToken refreshToken = refreshTokenRepository.findByToken(tokenValue)
                .orElseThrow(() -> new InvalidOperationException("Nie znaleziono tokenu odświeżającego"));

        if (refreshToken.getRevoked())
            throw new InvalidOperationException("Token odświeżający został unieważniony");
        if (refreshToken.getExpiresAt().isBefore(Instant.now()))
            throw new InvalidOperationException("Token odświeżający wygasł");

        UserPrincipal principal = (UserPrincipal) userDetailsService.loadUserById(refreshToken.getUser().getId());
        return jwtTokenProvider.generateAccessToken(principal);
    }

    @Override
    @Transactional
    public void revokeAll(Long userId) {
        refreshTokenRepository.revokeAllByUserId(userId);
    }
}
