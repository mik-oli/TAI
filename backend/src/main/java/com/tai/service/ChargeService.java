package com.tai.service;

import com.tai.dto.request.CorrectChargeRequest;
import com.tai.dto.request.CreateChargeRequest;
import com.tai.dto.response.ChargeResponse;
import com.tai.dto.response.GenerateChargesResult;

import java.time.LocalDate;
import java.util.List;

public interface ChargeService {

    ChargeResponse create(CreateChargeRequest request);

    ChargeResponse getById(Long id);

    List<ChargeResponse> getByFlat(Long flatId);

    List<ChargeResponse> getByFlats(java.util.List<Long> flatIds);

    List<ChargeResponse> getByFlatAndPeriod(Long flatId, LocalDate from, LocalDate to);

    List<ChargeResponse> getOutstandingByFlat(Long flatId);

    ChargeResponse applyCorrection(Long id, CorrectChargeRequest request, Long changedByUserId);

    GenerateChargesResult generateAnnualCharges(int year, Integer month);
}
