package com.tai.service.impl;

import com.tai.dto.request.CreateFlatRequest;
import com.tai.dto.request.UpdateFlatRequest;
import com.tai.dto.response.FlatResponse;
import com.tai.dto.response.FlatSummaryResponse;
import com.tai.model.entity.Flat;
import com.tai.model.entity.Owner;
import com.tai.model.entity.User;
import com.tai.repository.FlatRepository;
import com.tai.repository.OwnerRepository;
import com.tai.repository.UserRepository;
import com.tai.exception.DuplicateResourceException;
import com.tai.exception.ResourceNotFoundException;
import com.tai.mapper.FlatMapper;
import com.tai.service.AuditLogService;
import com.tai.service.FlatService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class FlatServiceImpl implements FlatService {

    private final FlatRepository flatRepository;
    private final OwnerRepository ownerRepository;
    private final UserRepository userRepository;
    private final FlatMapper flatMapper;
    private final AuditLogService auditLogService;

    @Override
    @Transactional
    public FlatResponse create(CreateFlatRequest request, Long changedByUserId) {
        if (flatRepository.existsByBuildingNumberAndFlatNumber(request.getBuildingNumber(), request.getFlatNumber())) {
            throw new DuplicateResourceException("Flat", "buildingNumber/flatNumber", request.getBuildingNumber() + "/" + request.getFlatNumber());
        }
        Owner owner = ownerRepository.findById(request.getOwnerId()).orElseThrow(() -> new ResourceNotFoundException("Owner", request.getOwnerId()));
        Flat flat = flatMapper.toEntity(request);
        flat.setOwner(owner);
        Flat saved = flatRepository.save(flat);

        User changedBy = userRepository.findById(changedByUserId).orElse(null);
        auditLogService.log("flats", saved.getId(), changedBy, "created", null, saved.getBuildingNumber() + "/" + saved.getFlatNumber());

        return flatMapper.toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public FlatResponse getById(Long id) {
        return flatMapper.toResponse(findById(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<FlatSummaryResponse> getAll() {
        return flatRepository.findAll().stream()
                .map(flatMapper::toSummaryResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<FlatSummaryResponse> getByOwner(Long ownerId) {
        return flatRepository.findAllByOwnerId(ownerId).stream()
                .map(flatMapper::toSummaryResponse)
                .toList();
    }

    @Override
    @Transactional
    public FlatResponse update(Long id, UpdateFlatRequest request, Long changedByUserId) {
        Flat flat = findById(id);
        boolean addressChanged = !flat.getBuildingNumber().equals(request.getBuildingNumber())
                || !flat.getFlatNumber().equals(request.getFlatNumber());
        if (addressChanged && flatRepository.existsByBuildingNumberAndFlatNumber(request.getBuildingNumber(), request.getFlatNumber()))
            throw new DuplicateResourceException("Flat", "buildingNumber/flatNumber", request.getBuildingNumber() + "/" + request.getFlatNumber());

        Owner owner = ownerRepository.findById(request.getOwnerId()).orElseThrow(() -> new ResourceNotFoundException("Owner", request.getOwnerId()));

        String oldBuildingNumber = flat.getBuildingNumber();
        String oldFlatNumber = flat.getFlatNumber();
        Long oldOwnerId = flat.getOwner() != null ? flat.getOwner().getId() : null;
        String oldAreaM2 = flat.getAreaM2() != null ? flat.getAreaM2().toPlainString() : null;

        flatMapper.updateEntity(request, flat);
        flat.setOwner(owner);
        Flat saved = flatRepository.save(flat);

        User changedBy = userRepository.findById(changedByUserId).orElse(null);
        logFieldChange(saved.getId(), changedBy, "buildingNumber", oldBuildingNumber, saved.getBuildingNumber());
        logFieldChange(saved.getId(), changedBy, "flatNumber", oldFlatNumber, saved.getFlatNumber());
        logFieldChange(saved.getId(), changedBy, "ownerId", String.valueOf(oldOwnerId), String.valueOf(owner.getId()));
        logFieldChange(saved.getId(), changedBy, "areaM2", oldAreaM2, saved.getAreaM2() != null ? saved.getAreaM2().toPlainString() : null);

        return flatMapper.toResponse(saved);
    }

    private void logFieldChange(Long recordId, User changedBy, String fieldName, String oldValue, String newValue) {
        if (!Objects.equals(oldValue, newValue)) {
            auditLogService.log("flats", recordId, changedBy, fieldName, oldValue, newValue);
        }
    }

    @Override
    @Transactional
    public void delete(Long id, Long changedByUserId) {
        Flat flat = findById(id);
        String label = flat.getBuildingNumber() + "/" + flat.getFlatNumber();
        User changedBy = userRepository.findById(changedByUserId).orElse(null);
        flatRepository.delete(flat);
        auditLogService.log("flats", id, changedBy, "deleted", label, null);
    }

    private Flat findById(Long id) {
        return flatRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Flat", id));
    }
}
