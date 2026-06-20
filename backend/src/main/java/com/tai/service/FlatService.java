package com.tai.service;

import com.tai.dto.request.CreateFlatRequest;
import com.tai.dto.request.UpdateFlatRequest;
import com.tai.dto.response.FlatResponse;
import com.tai.dto.response.FlatSummaryResponse;

import java.util.List;

public interface FlatService {

    FlatResponse create(CreateFlatRequest request, Long changedByUserId);

    FlatResponse getById(Long id);

    List<FlatSummaryResponse> getAll();

    List<FlatSummaryResponse> getByOwner(Long ownerId);

    FlatResponse update(Long id, UpdateFlatRequest request, Long changedByUserId);

    void delete(Long id, Long changedByUserId);
}
