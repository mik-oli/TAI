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
public class AggregateStatementResponse {

    private LocalDate periodFrom;
    private LocalDate periodTo;
    private BigDecimal totalCharges;
    private BigDecimal totalPayments;
    private BigDecimal totalClosingBalance;
    private int flatCount;
    private List<LedgerStatementResponse> statements;
}
