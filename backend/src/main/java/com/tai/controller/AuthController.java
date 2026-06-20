package com.tai.controller;

import com.tai.dto.request.LoginRequest;
import com.tai.dto.request.RefreshTokenRequest;
import com.tai.dto.response.TokenResponse;
import com.tai.security.RefreshTokenService;
import com.tai.security.UserPrincipal;
import com.tai.security.JwtTokenProvider;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final RefreshTokenService refreshTokenService;

    @PostMapping("/login")
    public TokenResponse login(@Valid @RequestBody LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        String accessToken = jwtTokenProvider.generateAccessToken(principal);
        String refreshToken = refreshTokenService.create(principal.getId()).getToken();
        return new TokenResponse(accessToken, refreshToken, jwtTokenProvider.getAccessTokenExpirationMs());
    }

    @PostMapping("/refresh")
    public TokenResponse refresh(@Valid @RequestBody RefreshTokenRequest request) {
        String accessToken = refreshTokenService.validateAndIssueAccessToken(request.getRefreshToken());
        return new TokenResponse(accessToken, request.getRefreshToken(), jwtTokenProvider.getAccessTokenExpirationMs());
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(@AuthenticationPrincipal UserPrincipal principal) {
        refreshTokenService.revokeAll(principal.getId());
    }
}
