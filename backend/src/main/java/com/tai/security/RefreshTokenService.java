package com.tai.security;

import com.tai.model.entity.RefreshToken;

public interface RefreshTokenService {

    RefreshToken create(Long userId);

    String validateAndIssueAccessToken(String token);

    void revokeAll(Long userId);
}
