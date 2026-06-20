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
public class ChargeResponse {

    private Long id;
    private Long flatId;
    private String flatLabel;
    private ChargeType type;
    private BigDecimal amount;
    private BigDecimal amountDue;
    private LocalDate periodFrom;
    private LocalDate periodTo;
    private BigDecimal manualCorrection;
    private LocalDateTime createdAt;
}
