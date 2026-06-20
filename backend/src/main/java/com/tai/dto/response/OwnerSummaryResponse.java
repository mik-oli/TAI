package com.tai.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OwnerSummaryResponse {

    private Long id;
    private String firstName;
    private String lastName;
    private String phone;
    private String payerCode;
}
