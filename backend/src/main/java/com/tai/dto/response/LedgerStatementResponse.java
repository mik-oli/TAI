package com.tai.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LedgerStatementResponse {

    private Long flatId;
    private String flatLabel;
    private LocalDate periodFrom;
    private LocalDate periodTo;
    private BigDecimal openingBalance;
    private BigDecimal totalCharges;
    private BigDecimal totalPayments;
    private BigDecimal closingBalance;
    private List<LedgerEntryResponse> entries;
}
