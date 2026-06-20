package com.tai.mapper;

import com.tai.dto.response.LedgerEntryResponse;
import com.tai.model.entity.LedgerEntry;
import org.mapstruct.*;

@Mapper(componentModel = "spring")
public interface LedgerEntryMapper {

    @Mapping(target = "flatId", source = "flat.id")
    @Mapping(target = "chargeId", source = "charge.id")
    @Mapping(target = "paymentId", source = "payment.id")
    @Mapping(target = "balanceBefore", ignore = true)
    LedgerEntryResponse toResponse(LedgerEntry ledgerEntry);
}
