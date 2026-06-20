package com.tai.mapper;

import com.tai.dto.response.ChargeResponse;
import com.tai.model.entity.Charge;
import org.mapstruct.*;

@Mapper(componentModel = "spring")
public interface ChargeMapper {

    @Mapping(target = "flatId", source = "flat.id")
    @Mapping(target = "flatLabel", expression = "java(charge.getFlat().getBuildingNumber() + \"/\" + charge.getFlat().getFlatNumber())")
    ChargeResponse toResponse(Charge charge);
}
