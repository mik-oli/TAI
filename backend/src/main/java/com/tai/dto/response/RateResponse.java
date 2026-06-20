package com.tai.dto.response;

import com.tai.model.enums.ChargeType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RateResponse {

    private Long id;
    private ChargeType type;
    private BigDecimal value;
    private LocalDate validFrom;
    private LocalDate validTo;
    private LocalDateTime createdAt;
    private Long createdById;
}
