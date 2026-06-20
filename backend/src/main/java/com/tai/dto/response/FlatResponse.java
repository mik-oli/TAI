package com.tai.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class FlatResponse {

    private Long id;
    private String buildingNumber;
    private String flatNumber;
    private BigDecimal areaM2;
    private OwnerSummaryResponse owner;
    private List<MeterResponse> meters;
    private LocalDateTime createdAt;
}
