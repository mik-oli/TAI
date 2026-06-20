package com.tai.service.impl;

import com.tai.dto.request.CreateUserRequest;
import com.tai.dto.request.UpdateOwnProfileRequest;
import com.tai.dto.request.UpdateUserRequest;
import com.tai.dto.response.OwnProfileResponse;
import com.tai.dto.response.UserResponse;
import com.tai.model.entity.Owner;
import com.tai.model.entity.User;
import com.tai.repository.OwnerRepository;
import com.tai.repository.UserRepository;
import com.tai.exception.DuplicateResourceException;
import com.tai.exception.ResourceNotFoundException;
import com.tai.mapper.UserMapper;
import com.tai.service.AuditLogService;
import com.tai.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final OwnerRepository ownerRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;

    @Override
    @Transactional
    public UserResponse create(CreateUserRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("User", "email", request.getEmail());
        }
        User user = userMapper.toEntity(request);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        if (request.getOwnerId() != null) {
            Owner owner = ownerRepository.findById(request.getOwnerId()).orElseThrow(() -> new ResourceNotFoundException("Owner", request.getOwnerId()));
            user.setOwner(owner);
        }
        return userMapper.toResponse(userRepository.save(user));
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getById(Long id) {
        return userMapper.toResponse(findById(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserResponse> getAll() {
        return userRepository.findAll().stream()
                .map(userMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public UserResponse update(Long id, UpdateUserRequest request) {
        User user = findById(id);
        if (!user.getEmail().equals(request.getEmail()) && userRepository.existsByEmail(request.getEmail()))
            throw new DuplicateResourceException("User", "email", request.getEmail());

        user.setEmail(request.getEmail());
        user.setRole(request.getRole());
        if (request.getOwnerId() != null) {
            Owner owner = ownerRepository.findById(request.getOwnerId()).orElseThrow(() -> new ResourceNotFoundException("Owner", request.getOwnerId()));
            user.setOwner(owner);
        } else {
            user.setOwner(null);
        }
        return userMapper.toResponse(userRepository.save(user));
    }

    @Override
    @Transactional
    public void deactivate(Long id, Long changedByUserId) {
        User user = findById(id);
        user.setActive(false);
        User saved = userRepository.save(user);
        User changedBy = userRepository.findById(changedByUserId).orElse(null);
        auditLogService.log("users", id, changedBy, "active", "true", "false");
        userMapper.toResponse(saved);
    }

    @Override
    @Transactional
    public void activate(Long id, Long changedByUserId) {
        User user = findById(id);
        user.setActive(true);
        User saved = userRepository.save(user);
        User changedBy = userRepository.findById(changedByUserId).orElse(null);
        auditLogService.log("users", id, changedBy, "active", "false", "true");
        userMapper.toResponse(saved);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        User user = findById(id);
        userRepository.delete(user);
    }

    private User findById(Long id) {
        return userRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("User", id));
    }

    @Override
    @Transactional(readOnly = true)
    public OwnProfileResponse getOwnProfile(Long userId) {
        User user = findById(userId);
        return toOwnProfileResponse(user);
    }

    @Override
    @Transactional
    public OwnProfileResponse updateOwnProfile(Long userId, UpdateOwnProfileRequest request) {
        User user = findById(userId);

        if (request.getEmail() != null && !request.getEmail().isBlank() && !request.getEmail().equals(user.getEmail())) {
            if (userRepository.existsByEmail(request.getEmail()))
                throw new DuplicateResourceException("User", "email", request.getEmail());

            String oldEmail = user.getEmail();
            user.setEmail(request.getEmail());
            auditLogService.log("users", userId, user, "email", oldEmail, request.getEmail());
        }

        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
            auditLogService.log("users", userId, user, "password", null, "(zmieniono)");
        }

        userRepository.save(user);

        Owner owner = user.getOwner();
        if (owner != null && request.getPhone() != null) {
            String oldPhone = owner.getPhone();
            String newPhone = request.getPhone().isBlank() ? null : request.getPhone();
            if (!Objects.equals(oldPhone, newPhone)) {
                owner.setPhone(newPhone);
                ownerRepository.save(owner);
                auditLogService.log("owners", owner.getId(), user, "phone", oldPhone, newPhone);
            }
        }

        return toOwnProfileResponse(user);
    }

    private OwnProfileResponse toOwnProfileResponse(User user) {
        Owner owner = user.getOwner();
        return new OwnProfileResponse(
                user.getId(),
                user.getEmail(),
                user.getRole(),
                owner != null ? owner.getId() : null,
                owner != null ? owner.getFirstName() : null,
                owner != null ? owner.getLastName() : null,
                owner != null ? owner.getPhone() : null,
                owner != null ? owner.getPayerCode() : null
        );
    }
}
