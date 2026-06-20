package com.tai.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PagedAuditLogResponse {

    private List<AuditLogResponse> entries;
    private long totalElements;
    private int totalPages;
    private int page;
    private int pageSize;
}
