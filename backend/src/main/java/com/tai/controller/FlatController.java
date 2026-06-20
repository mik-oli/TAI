package com.tai.controller;

import com.tai.dto.request.CreateFlatRequest;
import com.tai.dto.request.UpdateFlatRequest;
import com.tai.dto.response.FlatResponse;
import com.tai.dto.response.FlatSummaryResponse;
import com.tai.model.entity.User;
import com.tai.repository.UserRepository;
import com.tai.exception.ResourceNotFoundException;
import com.tai.security.UserPrincipal;
import com.tai.service.FlatService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.List;

@RestController
@RequestMapping("/api/flats")
@RequiredArgsConstructor
public class FlatController {

    private final FlatService flatService;
    private final UserRepository userRepository;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public FlatResponse create(@Valid @RequestBody CreateFlatRequest request,
                                @AuthenticationPrincipal UserPrincipal principal) {
        return flatService.create(request, principal.getId());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'WLASCICIEL')")
    public FlatResponse getById(@PathVariable Long id) {
        return flatService.getById(id);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'WLASCICIEL')")
    public List<FlatSummaryResponse> getAll(@RequestParam(required = false) Long ownerId, @AuthenticationPrincipal UserPrincipal principal) {

        boolean isAdmin = principal.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        if (!isAdmin) {
            User user = userRepository.findById(principal.getId()).orElseThrow(() -> new ResourceNotFoundException("User", principal.getId()));
            if (user.getOwner() == null)
                return Collections.emptyList();
            return flatService.getByOwner(user.getOwner().getId());
        }

        if (ownerId != null)
            return flatService.getByOwner(ownerId);
        return flatService.getAll();
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public FlatResponse update(@PathVariable Long id, @Valid @RequestBody UpdateFlatRequest request, @AuthenticationPrincipal UserPrincipal principal) {
        return flatService.update(id, request, principal.getId());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable Long id, @AuthenticationPrincipal UserPrincipal principal) {
        flatService.delete(id, principal.getId());
    }
}
