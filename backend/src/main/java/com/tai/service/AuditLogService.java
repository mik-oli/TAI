package com.tai.service;

import com.tai.dto.response.PagedAuditLogResponse;
import com.tai.model.entity.User;

import java.time.LocalDateTime;

public interface AuditLogService {

    void log(String tableName, Long recordId, User changedBy, String fieldName, String oldValue, String newValue);

    PagedAuditLogResponse search(String tableName, Long changedById, LocalDateTime from, LocalDateTime to, int page, int pageSize, String sortBy, String sortDir);
}
