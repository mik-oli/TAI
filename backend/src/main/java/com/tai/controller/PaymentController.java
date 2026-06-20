package com.tai.controller;

import com.tai.dto.request.AssignPaymentRequest;
import com.tai.dto.request.CreatePaymentRequest;
import com.tai.dto.request.UpdatePaymentRequest;
import com.tai.dto.response.PaymentResponse;
import com.tai.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public PaymentResponse create(@Valid @RequestBody CreatePaymentRequest request) {
        return paymentService.create(request);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'WLASCICIEL')")
    public PaymentResponse getById(@PathVariable Long id) {
        return paymentService.getById(id);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<PaymentResponse> getAll(
            @RequestParam(required = false) Long flatId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        if (flatId != null && from != null && to != null)
            return paymentService.getByFlatAndPeriod(flatId, from, to);
        if (flatId != null)
            return paymentService.getByFlat(flatId);
        return paymentService.getAll();
    }

    @GetMapping("/unassigned")
    @PreAuthorize("hasRole('ADMIN')")
    public List<PaymentResponse> getUnassigned() {
        return paymentService.getUnassigned();
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public PaymentResponse update(@PathVariable Long id, @Valid @RequestBody UpdatePaymentRequest request) {
        return paymentService.update(id, request);
    }

    @PatchMapping("/{id}/assign")
    @PreAuthorize("hasRole('ADMIN')")
    public PaymentResponse assign(@PathVariable Long id, @Valid @RequestBody AssignPaymentRequest request) {
        return paymentService.assign(id, request);
    }

    @PostMapping("/import")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public List<PaymentResponse> importFromCsv(@RequestParam("file") MultipartFile file) {
        return paymentService.importFromCsv(file);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable Long id) {
        paymentService.delete(id);
    }
}
