package com.tai.controller;

import com.tai.dto.request.CreateRateRequest;
import com.tai.dto.request.UpdateRateRequest;
import com.tai.dto.response.RateResponse;
import com.tai.model.enums.ChargeType;
import com.tai.security.UserPrincipal;
import com.tai.service.RateService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rates")
@RequiredArgsConstructor
public class RateController {

    private final RateService rateService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public RateResponse create(
            @Valid @RequestBody CreateRateRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return rateService.create(request, principal.getId());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public RateResponse getById(@PathVariable Long id) {
        return rateService.getById(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public RateResponse update(@PathVariable Long id, @Valid @RequestBody UpdateRateRequest request, @AuthenticationPrincipal UserPrincipal principal) {
        return rateService.update(id, request, principal.getId());
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<RateResponse> getAll(@RequestParam(required = false) ChargeType type) {
        if (type != null)
            return rateService.getByType(type);
        return rateService.getAll();
    }

    @GetMapping("/current")
    @PreAuthorize("hasRole('ADMIN')")
    public List<RateResponse> getCurrentRates() {
        return rateService.getCurrentRates();
    }
}
