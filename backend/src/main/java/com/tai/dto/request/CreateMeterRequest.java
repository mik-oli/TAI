package com.tai.dto.request;

import com.tai.model.enums.MeterType;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateMeterRequest {

    @NotNull
    private Long flatId;

    @NotNull
    private MeterType type;

    @Size(max = 50)
    private String serialNumber;
}
