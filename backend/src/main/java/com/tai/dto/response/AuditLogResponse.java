package com.tai.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AuditLogResponse {

    private Long id;
    private String tableName;
    private Long recordId;
    private Long changedById;
    private String changedByEmail;
    private LocalDateTime changedAt;
    private String fieldName;
    private String oldValue;
    private String newValue;
}
