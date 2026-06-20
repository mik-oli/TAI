package com.tai.service.impl;

import com.tai.dto.request.CreateRateRequest;
import com.tai.dto.request.UpdateRateRequest;
import com.tai.dto.response.RateResponse;
import com.tai.model.entity.Rate;
import com.tai.model.entity.User;
import com.tai.model.enums.ChargeType;
import com.tai.repository.RateRepository;
import com.tai.repository.UserRepository;
import com.tai.exception.InvalidOperationException;
import com.tai.exception.ResourceNotFoundException;
import com.tai.mapper.RateMapper;
import com.tai.service.AuditLogService;
import com.tai.service.RateService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class RateServiceImpl implements RateService {

    private final RateRepository rateRepository;
    private final UserRepository userRepository;
    private final RateMapper rateMapper;
    private final AuditLogService auditLogService;

    @Override
    @Transactional
    public RateResponse create(CreateRateRequest request, Long createdByUserId) {
        if (request.getValidTo() != null && request.getValidTo().isBefore(request.getValidFrom()))
            throw new InvalidOperationException("Data końca obowiązywania musi być późniejsza niż data początku");

        User createdBy = userRepository.findById(createdByUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User", createdByUserId));

        List<Rate> existing = rateRepository.findAllByTypeOrderByValidFromDesc(request.getType());
        Rate autoClose = validateContinuityAndFindAutoClose(existing, request.getType(), request.getValidFrom(), request.getValidTo(), null);
        if (autoClose != null) {
            LocalDate newValidTo = request.getValidFrom().minusDays(1);
            auditLogService.log("rates", autoClose.getId(), createdBy, "validTo",
                    autoClose.getValidTo() == null ? null : autoClose.getValidTo().toString(), newValidTo.toString());
            autoClose.setValidTo(newValidTo);
            rateRepository.save(autoClose);
        }

        Rate rate = rateMapper.toEntity(request);
        rate.setCreatedBy(createdBy);
        Rate saved = rateRepository.save(rate);

        auditLogService.log("rates", saved.getId(), createdBy, "created", null,
                saved.getType() + " " + saved.getValue() + " od " + saved.getValidFrom());

        return rateMapper.toResponse(saved);
    }

    @Override
    @Transactional
    public RateResponse update(Long id, UpdateRateRequest request, Long changedByUserId) {
        if (request.getValidTo() != null && request.getValidTo().isBefore(request.getValidFrom()))
            throw new InvalidOperationException("Data końca obowiązywania musi być późniejsza niż data początku");

        Rate rate = findById(id);
        User changedBy = userRepository.findById(changedByUserId).orElse(null);

        List<Rate> existing = rateRepository.findAllByTypeOrderByValidFromDesc(request.getType());
        Rate autoClose = validateContinuityAndFindAutoClose(existing, request.getType(), request.getValidFrom(), request.getValidTo(), id);
        if (autoClose != null) {
            LocalDate newValidTo = request.getValidFrom().minusDays(1);
            auditLogService.log("rates", autoClose.getId(), changedBy, "validTo",
                    autoClose.getValidTo() == null ? null : autoClose.getValidTo().toString(), newValidTo.toString());
            autoClose.setValidTo(newValidTo);
            rateRepository.save(autoClose);
        }

        ChargeType oldType = rate.getType();
        String oldValue = rate.getValue() != null ? rate.getValue().toPlainString() : null;
        LocalDate oldValidFrom = rate.getValidFrom();
        LocalDate oldValidTo = rate.getValidTo();

        rate.setType(request.getType());
        rate.setValue(request.getValue());
        rate.setValidFrom(request.getValidFrom());
        rate.setValidTo(request.getValidTo());
        Rate saved = rateRepository.save(rate);

        logFieldChange(saved.getId(), changedBy, "type", oldType == null ? null : oldType.toString(), saved.getType().toString());
        logFieldChange(saved.getId(), changedBy, "value", oldValue, saved.getValue() != null ? saved.getValue().toPlainString() : null);
        logFieldChange(saved.getId(), changedBy, "validFrom", oldValidFrom == null ? null : oldValidFrom.toString(),
                saved.getValidFrom() == null ? null : saved.getValidFrom().toString());
        logFieldChange(saved.getId(), changedBy, "validTo", oldValidTo == null ? null : oldValidTo.toString(),
                saved.getValidTo() == null ? null : saved.getValidTo().toString());

        return rateMapper.toResponse(saved);
    }

    private void logFieldChange(Long recordId, User changedBy, String fieldName, String oldValue, String newValue) {
        if (!Objects.equals(oldValue, newValue)) {
            auditLogService.log("rates", recordId, changedBy, fieldName, oldValue, newValue);
        }
    }

    private Rate validateContinuityAndFindAutoClose(List<Rate> existing, ChargeType type, LocalDate validFrom, LocalDate validTo, Long excludeId) {
        List<Rate> others = existing.stream()
                .filter(r -> !r.getId().equals(excludeId))
                .toList();

        if (others.isEmpty())
            return null;

        for (Rate other : others) {
            if (other.getValidTo() == null) continue;
            boolean overlaps = !validFrom.isAfter(other.getValidTo()) && (validTo == null || !validTo.isBefore(other.getValidFrom()));
            if (overlaps) {
                throw new InvalidOperationException(
                        "Nowy okres stawki nakłada się z istniejącą stawką (" + other.getValidFrom() + " - " + other.getValidTo() + ")");
            }
        }

        Rate openEnded = others.stream().filter(r -> r.getValidTo() == null).findFirst().orElse(null);

        if (openEnded != null) {
            if (!validFrom.isAfter(openEnded.getValidFrom())) {
                throw new InvalidOperationException(
                        "Nowa stawka musi zaczynać się po dacie początkowej aktualnie obowiązującej stawki (" + openEnded.getValidFrom() + ")");
            }
            return openEnded;
        }

        Rate mostRecentClosed = others.stream()
                .max(Comparator.comparing(Rate::getValidTo))
                .orElse(null);
        if (!validFrom.equals(mostRecentClosed.getValidTo().plusDays(1))) {
            throw new InvalidOperationException(
                    "Nowa stawka musi zaczynać się dzień po zakończeniu poprzedniej stawki ("
                            + mostRecentClosed.getValidTo().plusDays(1) + "), aby uniknąć przerwy w ciągłości");
        }
        return null;
    }

    @Override
    @Transactional(readOnly = true)
    public RateResponse getById(Long id) {
        return rateMapper.toResponse(findById(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<RateResponse> getAll() {
        return rateRepository.findAll().stream()
                .map(rateMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<RateResponse> getByType(ChargeType type) {
        return rateRepository.findAllByTypeOrderByValidFromDesc(type).stream()
                .map(rateMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<RateResponse> getCurrentRates() {
        return rateRepository.findAllCurrentRates().stream()
                .map(rateMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public RateResponse getActiveRateByTypeAndDate(ChargeType type, LocalDate date) {
        return rateMapper.toResponse(
                rateRepository.findActiveRateByTypeAndDate(type, date)
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "Nie znaleziono obowiązującej stawki dla typu " + type + " na dzień " + date))
        );
    }

    private Rate findById(Long id) {
        return rateRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Rate", id));
    }
}
