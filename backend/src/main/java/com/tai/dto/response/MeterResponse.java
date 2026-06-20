package com.tai.dto.response;

import com.tai.model.enums.MeterType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MeterResponse {

    private Long id;
    private Long flatId;
    private MeterType type;
    private String serialNumber;
}
