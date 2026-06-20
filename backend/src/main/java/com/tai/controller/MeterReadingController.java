package com.tai.controller;

import com.tai.dto.request.CreateMeterReadingRequest;
import com.tai.dto.response.FlatSummaryResponse;
import com.tai.dto.response.MeterReadingResponse;
import com.tai.model.entity.User;
import com.tai.repository.UserRepository;
import com.tai.exception.ResourceNotFoundException;
import com.tai.security.UserPrincipal;
import com.tai.service.FlatService;
import com.tai.service.MeterReadingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.List;

@RestController
@RequestMapping("/api/meter-readings")
@RequiredArgsConstructor
public class MeterReadingController {

    private final MeterReadingService meterReadingService;
    private final FlatService flatService;
    private final UserRepository userRepository;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public MeterReadingResponse create(
            @Valid @RequestBody CreateMeterReadingRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return meterReadingService.create(request, principal.getId());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'WLASCICIEL')")
    public MeterReadingResponse getById(@PathVariable Long id) {
        return meterReadingService.getById(id);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'WLASCICIEL')")
    public List<MeterReadingResponse> getByMeter(@RequestParam(required = false) Long meterId, @RequestParam(required = false) Long flatId, @AuthenticationPrincipal UserPrincipal principal) {
        if (meterId != null)
            return meterReadingService.getByMeter(meterId);
        if (flatId != null)
            return meterReadingService.getByFlat(flatId);

        List<Long> flatIds = resolveVisibleFlatIds(principal);
        return meterReadingService.getByFlats(flatIds);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable Long id, @AuthenticationPrincipal UserPrincipal principal) {
        meterReadingService.delete(id, principal.getId());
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
