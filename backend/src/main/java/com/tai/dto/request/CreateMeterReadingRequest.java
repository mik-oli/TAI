package com.tai.dto.request;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateMeterReadingRequest {

    @NotNull
    private Long meterId;

    @NotNull
    @DecimalMin(value = "0.000")
    @Digits(integer = 9, fraction = 3)
    private BigDecimal value;

    @NotNull
    private LocalDate readingDate;
}
