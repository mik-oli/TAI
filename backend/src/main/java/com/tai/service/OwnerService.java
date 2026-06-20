package com.tai.service;

import com.tai.dto.request.CreateOwnerRequest;
import com.tai.dto.request.UpdateOwnerRequest;
import com.tai.dto.response.OwnerResponse;
import com.tai.dto.response.OwnerSummaryResponse;

import java.util.List;

public interface OwnerService {

    OwnerResponse create(CreateOwnerRequest request);

    OwnerResponse getById(Long id);

    List<OwnerSummaryResponse> getAll();

    List<OwnerSummaryResponse> search(String name);

    OwnerResponse update(Long id, UpdateOwnerRequest request, Long changedByUserId);

    void delete(Long id);
}
