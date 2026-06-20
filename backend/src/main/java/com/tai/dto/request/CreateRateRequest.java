package com.tai.dto.request;

import com.tai.model.enums.ChargeType;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateRateRequest {

    @NotNull
    private ChargeType type;

    @NotNull
    @DecimalMin(value = "0.0001")
    @Digits(integer = 6, fraction = 4)
    private BigDecimal value;

    @NotNull
    private LocalDate validFrom;

    private LocalDate validTo;
}
