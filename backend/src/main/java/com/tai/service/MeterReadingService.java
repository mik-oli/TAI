package com.tai.service;

import com.tai.dto.request.CreateMeterReadingRequest;
import com.tai.dto.response.MeterReadingResponse;

import java.util.List;

public interface MeterReadingService {

    MeterReadingResponse create(CreateMeterReadingRequest request, Long enteredByUserId);

    MeterReadingResponse getById(Long id);

    List<MeterReadingResponse> getByMeter(Long meterId);

    List<MeterReadingResponse> getByFlat(Long flatId);

    List<MeterReadingResponse> getByFlats(java.util.List<Long> flatIds);

    void delete(Long id, Long changedByUserId);
}
