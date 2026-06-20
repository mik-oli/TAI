package com.tai.service;

import com.tai.dto.request.CreateUserRequest;
import com.tai.dto.request.UpdateOwnProfileRequest;
import com.tai.dto.request.UpdateUserRequest;
import com.tai.dto.response.OwnProfileResponse;
import com.tai.dto.response.UserResponse;

import java.util.List;

public interface UserService {

    UserResponse create(CreateUserRequest request);

    UserResponse getById(Long id);

    List<UserResponse> getAll();

    UserResponse update(Long id, UpdateUserRequest request);

    void deactivate(Long id, Long changedByUserId);

    void activate(Long id, Long changedByUserId);

    void delete(Long id);

    OwnProfileResponse getOwnProfile(Long userId);

    OwnProfileResponse updateOwnProfile(Long userId, UpdateOwnProfileRequest request);
}
