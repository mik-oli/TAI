package com.tai.service.impl;

import com.tai.dto.request.CreateMeterReadingRequest;
import com.tai.dto.response.MeterReadingResponse;
import com.tai.model.entity.Meter;
import com.tai.model.entity.MeterReading;
import com.tai.model.entity.User;
import com.tai.repository.MeterReadingRepository;
import com.tai.repository.MeterRepository;
import com.tai.repository.UserRepository;
import com.tai.exception.InvalidOperationException;
import com.tai.exception.ResourceNotFoundException;
import com.tai.mapper.MeterReadingMapper;
import com.tai.service.AuditLogService;
import com.tai.service.MeterReadingService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MeterReadingServiceImpl implements MeterReadingService {

    private final MeterReadingRepository meterReadingRepository;
    private final MeterRepository meterRepository;
    private final UserRepository userRepository;
    private final MeterReadingMapper meterReadingMapper;
    private final AuditLogService auditLogService;

    @Override
    @Transactional
    public MeterReadingResponse create(CreateMeterReadingRequest request, Long enteredByUserId) {
        Meter meter = meterRepository.findById(request.getMeterId()).orElseThrow(() -> new ResourceNotFoundException("Meter", request.getMeterId()));

        meterReadingRepository.findLatestBeforeDate(meter.getId(), request.getReadingDate())
                .ifPresent(previous -> {
                    if (request.getValue().compareTo(previous.getValue()) < 0) {
                        throw new InvalidOperationException(
                                "Wartość odczytu (" + request.getValue() + ") nie może być mniejsza niż poprzedni odczyt ("
                                        + previous.getValue() + ")");
                    }
                });

        User enteredBy = userRepository.findById(enteredByUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User", enteredByUserId));

        MeterReading reading = meterReadingMapper.toEntity(request);
        reading.setMeter(meter);
        reading.setEnteredBy(enteredBy);
        return meterReadingMapper.toResponse(meterReadingRepository.save(reading));
    }

    @Override
    @Transactional(readOnly = true)
    public MeterReadingResponse getById(Long id) {
        return meterReadingMapper.toResponse(findById(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<MeterReadingResponse> getByMeter(Long meterId) {
        return meterReadingRepository.findAllByMeterIdOrderByReadingDateDesc(meterId).stream()
                .map(meterReadingMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<MeterReadingResponse> getByFlat(Long flatId) {
        return meterReadingRepository.findAllByMeterFlatId(flatId).stream()
                .map(meterReadingMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<MeterReadingResponse> getByFlats(List<Long> flatIds) {
        if (flatIds.isEmpty()) return List.of();
        return meterReadingRepository.findAllByFlatIdIn(flatIds).stream()
                .map(meterReadingMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public void delete(Long id, Long changedByUserId) {
        MeterReading reading = findById(id);
        String label = reading.getValue() + " (" + reading.getReadingDate() + ")";
        User changedBy = userRepository.findById(changedByUserId).orElse(null);
        meterReadingRepository.delete(reading);
        auditLogService.log("meter_readings", id, changedBy, "deleted", label, null);
    }

    private MeterReading findById(Long id) {
        return meterReadingRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("MeterReading", id));
    }
}
