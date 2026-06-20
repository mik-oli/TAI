package com.tai.service.impl;

import com.tai.dto.request.CorrectChargeRequest;
import com.tai.dto.request.CreateChargeRequest;
import com.tai.dto.response.ChargeResponse;
import com.tai.dto.response.GenerateChargesResult;
import com.tai.model.entity.Charge;
import com.tai.model.entity.Flat;
import com.tai.model.entity.Rate;
import com.tai.model.entity.User;
import com.tai.model.enums.ChargeType;
import com.tai.repository.ChargeRepository;
import com.tai.repository.FlatRepository;
import com.tai.repository.RateRepository;
import com.tai.repository.UserRepository;
import com.tai.exception.InvalidOperationException;
import com.tai.exception.ResourceNotFoundException;
import com.tai.mapper.ChargeMapper;
import com.tai.service.AuditLogService;
import com.tai.service.ChargeService;
import com.tai.service.LedgerService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ChargeServiceImpl implements ChargeService {

    private final ChargeRepository chargeRepository;
    private final FlatRepository flatRepository;
    private final RateRepository rateRepository;
    private final ChargeMapper chargeMapper;
    private final LedgerService ledgerService;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    @Override
    @Transactional
    public ChargeResponse create(CreateChargeRequest request) {
        if (request.getPeriodTo().isBefore(request.getPeriodFrom()))
            throw new InvalidOperationException("Data końca okresu musi być późniejsza niż data początku okresu");
        Flat flat = flatRepository.findById(request.getFlatId()).orElseThrow(() -> new ResourceNotFoundException("Flat", request.getFlatId()));
        Rate rate = rateRepository.findActiveRateByTypeAndDate(request.getType(), request.getPeriodFrom())
                .orElseThrow(() -> new ResourceNotFoundException("Active rate for type " + request.getType() + " not found"));

        BigDecimal amount = calculateAmount(request.getType(), flat, rate);

        Charge charge = Charge.builder()
                .flat(flat)
                .type(request.getType())
                .amount(amount)
                .amountDue(amount)
                .periodFrom(request.getPeriodFrom())
                .periodTo(request.getPeriodTo())
                .build();

        Charge saved = chargeRepository.save(charge);
        ledgerService.recordCharge(saved);
        return chargeMapper.toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public ChargeResponse getById(Long id) {
        return chargeMapper.toResponse(findById(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ChargeResponse> getByFlat(Long flatId) {
        return chargeRepository.findAllByFlatIdOrderByPeriodFromDesc(flatId).stream()
                .map(chargeMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ChargeResponse> getByFlats(List<Long> flatIds) {
        if (flatIds.isEmpty()) return List.of();
        return chargeRepository.findAllByFlatIdIn(flatIds).stream()
                .map(chargeMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ChargeResponse> getByFlatAndPeriod(Long flatId, LocalDate from, LocalDate to) {
        return chargeRepository.findByFlatIdAndPeriod(flatId, from, to).stream()
                .map(chargeMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ChargeResponse> getOutstandingByFlat(Long flatId) {
        return chargeRepository.findOutstandingByFlatId(flatId).stream()
                .map(chargeMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public ChargeResponse applyCorrection(Long id, CorrectChargeRequest request, Long changedByUserId) {
        Charge charge = findById(id);
        BigDecimal previousCorrection = charge.getManualCorrection() != null
                ? charge.getManualCorrection() : BigDecimal.ZERO;
        BigDecimal newCorrection = previousCorrection.add(request.getManualCorrection()).setScale(2, RoundingMode.HALF_UP);
        BigDecimal correctedAmount = charge.getAmount().add(newCorrection).setScale(2, RoundingMode.HALF_UP);
        if (correctedAmount.compareTo(BigDecimal.ZERO) < 0) {
            throw new InvalidOperationException("Skorygowana kwota nie może być ujemna");
        }
        charge.setManualCorrection(newCorrection);
        charge.setAmountDue(correctedAmount);

        Charge saved = chargeRepository.save(charge);
        ledgerService.recordCorrection(saved, request.getManualCorrection());

        User changedBy = userRepository.findById(changedByUserId).orElse(null);
        auditLogService.log("charges", id, changedBy, "manualCorrection",
                previousCorrection.toPlainString(), newCorrection.toPlainString());

        return chargeMapper.toResponse(saved);
    }

    @Override
    @Transactional
    public GenerateChargesResult generateAnnualCharges(int year, Integer month) {
        List<Integer> monthsToProcess = month != null
                ? List.of(month)
                : List.of(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12);

        List<Flat> flats = flatRepository.findAll();
        List<ChargeType> areaBasedTypes = List.of(ChargeType.UTRZYMANIE, ChargeType.FUNDUSZ_REMONTOWY);

        List<Charge> charges = new ArrayList<>();
        java.util.LinkedHashSet<String> skippedPeriods = new java.util.LinkedHashSet<>();
        java.util.Locale polish = java.util.Locale.of("pl");

        for (Integer m : monthsToProcess) {
            LocalDate periodFrom = LocalDate.of(year, m, 1);
            LocalDate periodTo = periodFrom.withDayOfMonth(periodFrom.lengthOfMonth());

            for (ChargeType type : areaBasedTypes) {
                Optional<Rate> rate = rateRepository.findActiveRateByTypeAndDate(type, periodFrom);
                if (rate.isEmpty()) {
                    skippedPeriods.add(periodFrom.getMonth().getDisplayName(java.time.format.TextStyle.FULL, polish) + " " + year + " (" + type + ")");
                    continue;
                }
                for (Flat flat : flats) {
                    if (chargeRepository.existsByFlatIdAndTypeAndPeriodFrom(flat.getId(), type, periodFrom))
                        continue;

                    BigDecimal amount = calculateAmount(type, flat, rate.get());
                    Charge charge = Charge.builder()
                            .flat(flat)
                            .type(type)
                            .amount(amount)
                            .amountDue(amount)
                            .periodFrom(periodFrom)
                            .periodTo(periodTo)
                            .build();
                    charges.add(charge);
                }
            }
        }
        List<Charge> saved = chargeRepository.saveAll(charges);
        saved.forEach(ledgerService::recordCharge);

        return new GenerateChargesResult(saved.size(), new ArrayList<>(skippedPeriods));
    }

    private BigDecimal calculateAmount(ChargeType type, Flat flat, Rate rate) {
        BigDecimal raw = switch (type) {
            case UTRZYMANIE, FUNDUSZ_REMONTOWY -> flat.getAreaM2().multiply(rate.getValue());
            default -> rate.getValue();
        };
        return raw.setScale(2, RoundingMode.HALF_UP);
    }

    private Charge findById(Long id) {
        return chargeRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Charge", id));
    }
}
