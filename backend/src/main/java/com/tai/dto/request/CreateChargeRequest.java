package com.tai.dto.request;

import com.tai.model.enums.ChargeType;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateChargeRequest {

    @NotNull
    private Long flatId;

    @NotNull
    private ChargeType type;

    @NotNull
    private LocalDate periodFrom;

    @NotNull
    private LocalDate periodTo;
}
