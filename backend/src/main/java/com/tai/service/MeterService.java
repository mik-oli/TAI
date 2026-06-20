package com.tai.service;

import com.tai.dto.request.CreateMeterRequest;
import com.tai.dto.response.MeterResponse;

import java.util.List;

public interface MeterService {

    MeterResponse create(CreateMeterRequest request);

    MeterResponse getById(Long id);

    List<MeterResponse> getByFlat(Long flatId);

    void delete(Long id);
}
