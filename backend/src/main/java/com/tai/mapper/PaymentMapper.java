package com.tai.mapper;

import com.tai.dto.request.CreatePaymentRequest;
import com.tai.dto.request.UpdatePaymentRequest;
import com.tai.dto.response.PaymentResponse;
import com.tai.model.entity.Payment;
import org.mapstruct.*;

@Mapper(componentModel = "spring")
public interface PaymentMapper {

    @Mapping(target = "flatId", source = "flat.id")
    @Mapping(target = "flatLabel", expression = "java(payment.getFlat() != null ? payment.getFlat().getBuildingNumber() + \"/\" + payment.getFlat().getFlatNumber() : null)")
    PaymentResponse toResponse(Payment payment);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "flat", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "source", ignore = true)
    @Mapping(target = "registeredAt", ignore = true)
    Payment toEntity(CreatePaymentRequest request);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "flat", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "source", ignore = true)
    @Mapping(target = "registeredAt", ignore = true)
    void updateEntity(UpdatePaymentRequest request, @MappingTarget Payment payment);
}
