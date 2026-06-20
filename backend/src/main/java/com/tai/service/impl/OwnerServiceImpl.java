package com.tai.service.impl;

import com.tai.dto.request.CreateOwnerRequest;
import com.tai.dto.request.UpdateOwnerRequest;
import com.tai.dto.response.OwnerResponse;
import com.tai.dto.response.OwnerSummaryResponse;
import com.tai.model.entity.Owner;
import com.tai.model.entity.User;
import com.tai.repository.OwnerRepository;
import com.tai.repository.UserRepository;
import com.tai.exception.ResourceNotFoundException;
import com.tai.mapper.OwnerMapper;
import com.tai.service.AuditLogService;
import com.tai.service.OwnerService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OwnerServiceImpl implements OwnerService {

    private final OwnerRepository ownerRepository;
    private final UserRepository userRepository;
    private final OwnerMapper ownerMapper;
    private final AuditLogService auditLogService;

    @Override
    @Transactional
    public OwnerResponse create(CreateOwnerRequest request) {
        String payerCode = generateUniquePayerCode();
        Owner owner = ownerMapper.toEntity(request);
        owner.setPayerCode(payerCode);
        return ownerMapper.toResponse(ownerRepository.save(owner));
    }

    @Override
    @Transactional(readOnly = true)
    public OwnerResponse getById(Long id) {
        return ownerMapper.toResponse(findById(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<OwnerSummaryResponse> getAll() {
        return ownerRepository.findAll().stream()
                .map(ownerMapper::toSummaryResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<OwnerSummaryResponse> search(String name) {
        return ownerRepository.searchByName(name).stream()
                .map(ownerMapper::toSummaryResponse)
                .toList();
    }

    @Override
    @Transactional
    public OwnerResponse update(Long id, UpdateOwnerRequest request, Long changedByUserId) {
        Owner owner = findById(id);

        String oldFirstName = owner.getFirstName();
        String oldLastName = owner.getLastName();
        String oldPhone = owner.getPhone();

        ownerMapper.updateEntity(request, owner);
        Owner saved = ownerRepository.save(owner);

        User changedBy = userRepository.findById(changedByUserId).orElse(null);
        logFieldChange(id, changedBy, "firstName", oldFirstName, owner.getFirstName());
        logFieldChange(id, changedBy, "lastName", oldLastName, owner.getLastName());
        logFieldChange(id, changedBy, "phone", oldPhone, owner.getPhone());

        return ownerMapper.toResponse(saved);
    }

    private void logFieldChange(Long recordId, User changedBy, String fieldName, String oldValue, String newValue) {
        if (!Objects.equals(oldValue, newValue))
            auditLogService.log("owners", recordId, changedBy, fieldName, oldValue, newValue);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Owner owner = findById(id);
        ownerRepository.delete(owner);
    }

    private Owner findById(Long id) {
        return ownerRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Owner", id));
    }

    private String generateUniquePayerCode() {
        String code;
        do {
            code = UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
        } while (ownerRepository.existsByPayerCode(code));
        return code;
    }
}
