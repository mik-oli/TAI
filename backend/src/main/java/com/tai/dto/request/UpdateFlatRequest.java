package com.tai.dto.request;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateFlatRequest {

    @NotBlank
    @Size(max = 20)
    private String buildingNumber;

    @NotBlank
    @Size(max = 20)
    private String flatNumber;

    @NotNull
    @DecimalMin(value = "0.01")
    @Digits(integer = 6, fraction = 2)
    private BigDecimal areaM2;

    @NotNull
    private Long ownerId;
}
