package com.tai.service;

import com.tai.dto.response.AggregateStatementResponse;
import com.tai.dto.response.LedgerEntryResponse;
import com.tai.dto.response.LedgerStatementResponse;
import com.tai.model.entity.Charge;
import com.tai.model.entity.Payment;

import java.time.LocalDate;
import java.util.List;

public interface LedgerService {

    List<LedgerEntryResponse> getByFlat(Long flatId);

    LedgerStatementResponse getStatement(Long flatId, LocalDate from, LocalDate to);

    AggregateStatementResponse getAggregateStatement(List<Long> flatIds, LocalDate from, LocalDate to);

    void recordCharge(Charge charge);

    void recordCorrection(Charge charge, java.math.BigDecimal deltaAmount);

    void recordPayment(Payment payment);
}
