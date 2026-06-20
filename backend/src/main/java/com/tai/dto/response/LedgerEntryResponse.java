package com.tai.dto.response;

import com.tai.model.enums.LedgerEntryType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LedgerEntryResponse {

    private Long id;
    private Long flatId;
    private LedgerEntryType entryType;
    private Long chargeId;
    private Long paymentId;
    private BigDecimal operationAmount;
    private BigDecimal balanceBefore;
    private BigDecimal balanceAfter;
    private LocalDateTime operationAt;
    private String description;
}
