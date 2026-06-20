package com.tai.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OwnerResponse {

    private Long id;
    private String firstName;
    private String lastName;
    private String phone;
    private String payerCode;
    private LocalDateTime createdAt;
}
