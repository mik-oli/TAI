package com.tai.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MeterReadingResponse {

    private Long id;
    private Long meterId;
    private Long flatId;
    private String flatLabel;
    private String meterType;
    private BigDecimal value;
    private LocalDate readingDate;
    private LocalDateTime enteredAt;
    private Long enteredById;
    private String enteredByEmail;
}
