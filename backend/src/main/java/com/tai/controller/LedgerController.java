package com.tai.controller;

import com.tai.dto.response.AggregateStatementResponse;
import com.tai.dto.response.FlatSummaryResponse;
import com.tai.dto.response.LedgerEntryResponse;
import com.tai.dto.response.LedgerStatementResponse;
import com.tai.exception.ResourceNotFoundException;
import com.tai.model.entity.User;
import com.tai.repository.UserRepository;
import com.tai.security.UserPrincipal;
import com.tai.service.LedgerService;
import com.tai.service.FlatService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Collections;
import java.util.List;

import static java.math.BigDecimal.ZERO;

@RestController
@RequestMapping("/api/ledger")
@RequiredArgsConstructor
public class LedgerController {

    private final LedgerService ledgerService;
    private final FlatService flatService;
    private final UserRepository userRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'WLASCICIEL')")
    public List<LedgerEntryResponse> getByFlat(@RequestParam Long flatId) {
        return ledgerService.getByFlat(flatId);
    }

    @GetMapping("/statement")
    @PreAuthorize("hasAnyRole('ADMIN', 'WLASCICIEL')")
    public LedgerStatementResponse getStatement(
            @RequestParam Long flatId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return ledgerService.getStatement(flatId, from, to);
    }

    @GetMapping("/statement/aggregate")
    @PreAuthorize("hasAnyRole('ADMIN', 'WLASCICIEL')")
    public AggregateStatementResponse getAggregateStatement(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @AuthenticationPrincipal UserPrincipal principal) {

        List<Long> flatIds = resolveVisibleFlatIds(principal);
        if (flatIds.isEmpty())
            return new AggregateStatementResponse(from, to, ZERO, ZERO, ZERO, 0, Collections.emptyList());
        return ledgerService.getAggregateStatement(flatIds, from, to);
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
