package com.tai.controller;

import com.tai.dto.request.CreateOwnerRequest;
import com.tai.dto.request.UpdateOwnerRequest;
import com.tai.dto.response.OwnerResponse;
import com.tai.dto.response.OwnerSummaryResponse;
import com.tai.security.UserPrincipal;
import com.tai.service.OwnerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/owners")
@RequiredArgsConstructor
public class OwnerController {

    private final OwnerService ownerService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public OwnerResponse create(@Valid @RequestBody CreateOwnerRequest request) {
        return ownerService.create(request);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public OwnerResponse getById(@PathVariable Long id) {
        return ownerService.getById(id);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<OwnerSummaryResponse> getAll(@RequestParam(required = false) String search) {
        if (search != null && !search.isBlank())
            return ownerService.search(search);
        return ownerService.getAll();
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public OwnerResponse update(@PathVariable Long id, @Valid @RequestBody UpdateOwnerRequest request, @AuthenticationPrincipal UserPrincipal principal) {
        return ownerService.update(id, request, principal.getId());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable Long id) {
        ownerService.delete(id);
    }
}
