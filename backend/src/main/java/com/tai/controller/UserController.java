package com.tai.controller;

import com.tai.dto.request.CreateUserRequest;
import com.tai.dto.request.UpdateOwnProfileRequest;
import com.tai.dto.request.UpdateUserRequest;
import com.tai.dto.response.OwnProfileResponse;
import com.tai.dto.response.UserResponse;
import com.tai.security.UserPrincipal;
import com.tai.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('ADMIN', 'WLASCICIEL')")
    public OwnProfileResponse getOwnProfile(@AuthenticationPrincipal UserPrincipal principal) {
        return userService.getOwnProfile(principal.getId());
    }

    @PatchMapping("/me")
    @PreAuthorize("hasAnyRole('ADMIN', 'WLASCICIEL')")
    public OwnProfileResponse updateOwnProfile(
            @Valid @RequestBody UpdateOwnProfileRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return userService.updateOwnProfile(principal.getId(), request);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public UserResponse create(@Valid @RequestBody CreateUserRequest request) {
        return userService.create(request);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public UserResponse getById(@PathVariable Long id) {
        return userService.getById(id);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<UserResponse> getAll() {
        return userService.getAll();
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public UserResponse update(@PathVariable Long id, @Valid @RequestBody UpdateUserRequest request) {
        return userService.update(id, request);
    }

    @PatchMapping("/{id}/deactivate")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    public void deactivate(@PathVariable Long id, @AuthenticationPrincipal UserPrincipal principal) {
        userService.deactivate(id, principal.getId());
    }

    @PatchMapping("/{id}/activate")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    public void activate(@PathVariable Long id, @AuthenticationPrincipal UserPrincipal principal) {
        userService.activate(id, principal.getId());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable Long id) {
        userService.delete(id);
    }
}
