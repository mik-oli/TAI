package com.tai.mapper;

import com.tai.dto.response.AuditLogResponse;
import com.tai.model.entity.AuditLog;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface AuditLogMapper {

    @Mapping(target = "changedById", source = "changedBy.id")
    @Mapping(target = "changedByEmail", source = "changedBy.email")
    AuditLogResponse toResponse(AuditLog auditLog);
}
