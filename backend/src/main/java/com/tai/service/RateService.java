package com.tai.service;

import com.tai.dto.request.CreateRateRequest;
import com.tai.dto.request.UpdateRateRequest;
import com.tai.dto.response.RateResponse;
import com.tai.model.enums.ChargeType;

import java.time.LocalDate;
import java.util.List;

public interface RateService {

    RateResponse create(CreateRateRequest request, Long createdByUserId);

    RateResponse update(Long id, UpdateRateRequest request, Long changedByUserId);

    RateResponse getById(Long id);

    List<RateResponse> getAll();

    List<RateResponse> getByType(ChargeType type);

    List<RateResponse> getCurrentRates();

    RateResponse getActiveRateByTypeAndDate(ChargeType type, LocalDate date);
}
