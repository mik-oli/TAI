package com.tai.controller;

import com.tai.dto.request.CorrectChargeRequest;
import com.tai.dto.request.CreateChargeRequest;
import com.tai.dto.response.ChargeResponse;
import com.tai.dto.response.FlatSummaryResponse;
import com.tai.dto.response.GenerateChargesResult;
import com.tai.model.entity.User;
import com.tai.repository.UserRepository;
import com.tai.exception.ResourceNotFoundException;
import com.tai.security.UserPrincipal;
import com.tai.service.ChargeService;
import com.tai.service.FlatService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Collections;
import java.util.List;

@RestController
@RequestMapping("/api/charges")
@RequiredArgsConstructor
public class ChargeController {

    private final ChargeService chargeService;
    private final FlatService flatService;
    private final UserRepository userRepository;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public ChargeResponse create(@Valid @RequestBody CreateChargeRequest request) {
        return chargeService.create(request);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'WLASCICIEL')")
    public ChargeResponse getById(@PathVariable Long id) {
        return chargeService.getById(id);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'WLASCICIEL')")
    public List<ChargeResponse> getByFlat(
            @RequestParam(required = false) Long flatId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @AuthenticationPrincipal UserPrincipal principal) {

        if (flatId != null) {
            if (from != null && to != null)
                return chargeService.getByFlatAndPeriod(flatId, from, to);
            return chargeService.getByFlat(flatId);
        }

        List<Long> flatIds = resolveVisibleFlatIds(principal);
        return chargeService.getByFlats(flatIds);
    }

    @GetMapping("/outstanding")
    @PreAuthorize("hasAnyRole('ADMIN', 'WLASCICIEL')")
    public List<ChargeResponse> getOutstanding(@RequestParam Long flatId) {
        return chargeService.getOutstandingByFlat(flatId);
    }

    @PatchMapping("/{id}/correction")
    @PreAuthorize("hasRole('ADMIN')")
    public ChargeResponse applyCorrection(@PathVariable Long id, @Valid @RequestBody CorrectChargeRequest request, @AuthenticationPrincipal UserPrincipal principal) {
        return chargeService.applyCorrection(id, request, principal.getId());
    }

    @PostMapping("/generate-annual")
    @PreAuthorize("hasRole('ADMIN')")
    public GenerateChargesResult generateAnnual(@RequestParam int year, @RequestParam(required = false) Integer month) {
        return chargeService.generateAnnualCharges(year, month);
    }

    private List<Long> resolveVisibleFlatIds(UserPrincipal principal) {
        boolean isAdmin = principal.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        if (isAdmin)
            return flatService.getAll().stream().map(FlatSummaryResponse::getId).toList();

        User user = userRepository.findById(principal.getId()).orElseThrow(() -> new ResourceNotFoundException("User", principal.getId()));
        if (user.getOwner() == null)
            return Collections.emptyList();
        return flatService.getByOwner(user.getOwner().getId()).stream().map(FlatSummaryResponse::getId).toList();
    }
}
