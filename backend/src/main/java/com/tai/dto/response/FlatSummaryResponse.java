package com.tai.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class FlatSummaryResponse {

    private Long id;
    private String buildingNumber;
    private String flatNumber;
    private BigDecimal areaM2;
    private String ownerFullName;
}
