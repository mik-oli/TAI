package com.tai.service.impl;

import com.tai.dto.request.CreateMeterRequest;
import com.tai.dto.response.MeterResponse;
import com.tai.model.entity.Flat;
import com.tai.model.entity.Meter;
import com.tai.repository.FlatRepository;
import com.tai.repository.MeterRepository;
import com.tai.exception.DuplicateResourceException;
import com.tai.exception.InvalidOperationException;
import com.tai.exception.ResourceNotFoundException;
import com.tai.mapper.MeterMapper;
import com.tai.service.MeterService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MeterServiceImpl implements MeterService {

    private final MeterRepository meterRepository;
    private final FlatRepository flatRepository;
    private final MeterMapper meterMapper;

    @Override
    @Transactional
    public MeterResponse create(CreateMeterRequest request) {
        Flat flat = flatRepository.findById(request.getFlatId()).orElseThrow(() -> new ResourceNotFoundException("Flat", request.getFlatId()));
        if (meterRepository.findByFlatIdAndType(request.getFlatId(), request.getType()).isPresent())
            throw new InvalidOperationException("Lokal " + request.getFlatId() + " ma już licznik typu " + request.getType());

        if (request.getSerialNumber() != null && meterRepository.existsBySerialNumber(request.getSerialNumber()))
            throw new DuplicateResourceException("Meter", "serialNumber", request.getSerialNumber());

        Meter meter = meterMapper.toEntity(request);
        meter.setFlat(flat);
        return meterMapper.toResponse(meterRepository.save(meter));
    }

    @Override
    @Transactional(readOnly = true)
    public MeterResponse getById(Long id) {
        return meterMapper.toResponse(findById(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<MeterResponse> getByFlat(Long flatId) {
        return meterRepository.findAllByFlatId(flatId).stream()
                .map(meterMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Meter meter = findById(id);
        meterRepository.delete(meter);
    }

    private Meter findById(Long id) {
        return meterRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Meter", id));
    }
}
