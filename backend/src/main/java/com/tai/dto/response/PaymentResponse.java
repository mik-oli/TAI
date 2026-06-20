package com.tai.dto.response;

import com.tai.model.enums.PaymentStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaymentResponse {

    private Long id;
    private BigDecimal amount;
    private LocalDate paymentDate;
    private Long flatId;
    private String flatLabel;
    private PaymentStatus status;
    private String transferTitle;
    private String payerCode;
    private String source;
    private LocalDateTime registeredAt;
}
