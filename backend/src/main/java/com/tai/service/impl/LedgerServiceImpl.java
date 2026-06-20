package com.tai.service.impl;

import com.tai.dto.response.AggregateStatementResponse;
import com.tai.dto.response.LedgerEntryResponse;
import com.tai.dto.response.LedgerStatementResponse;
import com.tai.model.entity.Charge;
import com.tai.model.entity.Flat;
import com.tai.model.entity.LedgerEntry;
import com.tai.model.entity.Payment;
import com.tai.model.enums.LedgerEntryType;
import com.tai.repository.FlatRepository;
import com.tai.repository.LedgerEntryRepository;
import com.tai.exception.ResourceNotFoundException;
import com.tai.mapper.LedgerEntryMapper;
import com.tai.service.LedgerService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class LedgerServiceImpl implements LedgerService {

    private final LedgerEntryRepository ledgerEntryRepository;
    private final FlatRepository flatRepository;
    private final LedgerEntryMapper ledgerEntryMapper;

    @Override
    @Transactional(readOnly = true)
    public List<LedgerEntryResponse> getByFlat(Long flatId) {
        return ledgerEntryRepository.findAllByFlatIdOrderByOperationAtAsc(flatId).stream()
                .map(ledgerEntryMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public LedgerStatementResponse getStatement(Long flatId, LocalDate from, LocalDate to) {
        Flat flat = flatRepository.findById(flatId)
                .orElseThrow(() -> new ResourceNotFoundException("Flat", flatId));

        List<LedgerEntry> entries = ledgerEntryRepository.findByFlatIdAndPeriod(flatId, from, to);

        BigDecimal openingBalance = ledgerEntryRepository
                .findLatestByFlatIdBeforeDate(flatId, from)
                .map(LedgerEntry::getBalanceAfter)
                .orElse(BigDecimal.ZERO);

        BigDecimal totalCharges = entries.stream()
                .filter(e -> e.getEntryType() == LedgerEntryType.NALICZENIE)
                .map(LedgerEntry::getOperationAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalPayments = entries.stream()
                .filter(e -> e.getEntryType() == LedgerEntryType.PLATNOSC)
                .map(LedgerEntry::getOperationAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal closingBalance = entries.isEmpty() ? openingBalance
                : entries.getLast().getBalanceAfter();

        String flatLabel = flat.getBuildingNumber() + "/" + flat.getFlatNumber();

        List<LedgerEntryResponse> entryResponses = new java.util.ArrayList<>();
        BigDecimal runningBalance = openingBalance;
        for (LedgerEntry entry : entries) {
            LedgerEntryResponse response = ledgerEntryMapper.toResponse(entry);
            response.setBalanceBefore(runningBalance);
            entryResponses.add(response);
            runningBalance = entry.getBalanceAfter();
        }

        return new LedgerStatementResponse(
                flatId, flatLabel, from, to,
                openingBalance, totalCharges, totalPayments, closingBalance,
                entryResponses
        );
    }

    @Override
    @Transactional(readOnly = true)
    public AggregateStatementResponse getAggregateStatement(List<Long> flatIds, LocalDate from, LocalDate to) {
        List<LedgerStatementResponse> statements = flatIds.stream()
                .map(flatId -> getStatement(flatId, from, to))
                .toList();

        BigDecimal totalCharges = statements.stream()
                .map(LedgerStatementResponse::getTotalCharges)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalPayments = statements.stream()
                .map(LedgerStatementResponse::getTotalPayments)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalClosingBalance = statements.stream()
                .map(LedgerStatementResponse::getClosingBalance)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new AggregateStatementResponse(
                from, to, totalCharges, totalPayments, totalClosingBalance,
                statements.size(), statements
        );
    }

    @Override
    @Transactional
    public void recordCharge(Charge charge) {
        BigDecimal currentBalance = getCurrentBalance(charge.getFlat().getId());
        BigDecimal newBalance = currentBalance.subtract(charge.getAmountDue());

        LedgerEntry entry = LedgerEntry.builder()
                .flat(charge.getFlat())
                .entryType(LedgerEntryType.NALICZENIE)
                .charge(charge)
                .operationAmount(charge.getAmountDue())
                .balanceAfter(newBalance)
                .description(charge.getType().name() + " " + charge.getPeriodFrom() + " - " + charge.getPeriodTo())
                .build();

        ledgerEntryRepository.save(entry);
    }

    @Override
    @Transactional
    public void recordCorrection(Charge charge, BigDecimal deltaAmount) {
        if (deltaAmount.compareTo(BigDecimal.ZERO) == 0) return;

        BigDecimal currentBalance = getCurrentBalance(charge.getFlat().getId());
        BigDecimal newBalance = currentBalance.subtract(deltaAmount);

        LedgerEntry entry = LedgerEntry.builder()
                .flat(charge.getFlat())
                .entryType(LedgerEntryType.KOREKTA)
                .charge(charge)
                .operationAmount(deltaAmount)
                .balanceAfter(newBalance)
                .description("Korekta: " + charge.getType().name() + " " + charge.getPeriodFrom() + " - " + charge.getPeriodTo())
                .build();

        ledgerEntryRepository.save(entry);
    }

    @Override
    @Transactional
    public void recordPayment(Payment payment) {
        BigDecimal currentBalance = getCurrentBalance(payment.getFlat().getId());
        BigDecimal newBalance = currentBalance.add(payment.getAmount());

        LedgerEntry entry = LedgerEntry.builder()
                .flat(payment.getFlat())
                .entryType(LedgerEntryType.PLATNOSC)
                .payment(payment)
                .operationAmount(payment.getAmount())
                .balanceAfter(newBalance)
                .description("Payment " + payment.getPaymentDate()
                        + (payment.getTransferTitle() != null ? " - " + payment.getTransferTitle() : ""))
                .build();

        ledgerEntryRepository.save(entry);
    }

    private BigDecimal getCurrentBalance(Long flatId) {
        return ledgerEntryRepository.findLatestByFlatId(flatId)
                .map(LedgerEntry::getBalanceAfter)
                .orElse(BigDecimal.ZERO);
    }
}
