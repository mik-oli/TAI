package com.tai.service.impl;

import com.tai.dto.response.PagedAuditLogResponse;
import com.tai.model.entity.AuditLog;
import com.tai.model.entity.User;
import com.tai.repository.AuditLogRepository;
import com.tai.exception.InvalidOperationException;
import com.tai.mapper.AuditLogMapper;
import com.tai.service.AuditLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class AuditLogServiceImpl implements AuditLogService {

    private static final Set<String> SORTABLE_FIELDS = Set.of(
            "tableName", "recordId", "changedAt", "fieldName"
    );

    private final AuditLogRepository auditLogRepository;
    private final AuditLogMapper auditLogMapper;

    @Override
    @Transactional
    public void log(String tableName, Long recordId, User changedBy, String fieldName, String oldValue, String newValue) {
        AuditLog entry = AuditLog.builder()
                .tableName(tableName)
                .recordId(recordId)
                .changedBy(changedBy)
                .fieldName(fieldName)
                .oldValue(oldValue)
                .newValue(newValue)
                .build();
        auditLogRepository.save(entry);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedAuditLogResponse search(String tableName, Long changedById, LocalDateTime from, LocalDateTime to,
                                         int page, int pageSize, String sortBy, String sortDir) {
        if (!SORTABLE_FIELDS.contains(sortBy))
            throw new InvalidOperationException("Nieprawidłowe pole sortowania: " + sortBy);
        Sort.Direction direction = "asc".equalsIgnoreCase(sortDir) ? Sort.Direction.ASC : Sort.Direction.DESC;

        LocalDateTime effectiveFrom = from != null ? from : LocalDateTime.of(1970, 1, 1, 0, 0);
        LocalDateTime effectiveTo = to != null ? to : LocalDateTime.of(9999, 12, 31, 23, 59, 59);
        Page<AuditLog> result = auditLogRepository.search(
                tableName, changedById, effectiveFrom, effectiveTo,
                PageRequest.of(page, pageSize, Sort.by(direction, sortBy)));
        return new PagedAuditLogResponse(
                result.getContent().stream().map(auditLogMapper::toResponse).toList(),
                result.getTotalElements(),
                result.getTotalPages(),
                page,
                pageSize
        );
    }
}
