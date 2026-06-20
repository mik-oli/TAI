package com.tai.controller;

import com.tai.dto.request.CreateMeterRequest;
import com.tai.dto.response.MeterResponse;
import com.tai.service.MeterService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/meters")
@RequiredArgsConstructor
public class MeterController {

    private final MeterService meterService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public MeterResponse create(@Valid @RequestBody CreateMeterRequest request) {
        return meterService.create(request);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'WLASCICIEL')")
    public MeterResponse getById(@PathVariable Long id) {
        return meterService.getById(id);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'WLASCICIEL')")
    public List<MeterResponse> getByFlat(@RequestParam Long flatId) {
        return meterService.getByFlat(flatId);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable Long id) {
        meterService.delete(id);
    }
}
