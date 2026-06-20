package com.tai.mapper;

import com.tai.dto.request.CreateMeterReadingRequest;
import com.tai.dto.response.MeterReadingResponse;
import com.tai.model.entity.MeterReading;
import org.mapstruct.*;

@Mapper(componentModel = "spring")
public interface MeterReadingMapper {

    @Mapping(target = "meterId", source = "meter.id")
    @Mapping(target = "flatId", source = "meter.flat.id")
    @Mapping(target = "flatLabel", expression = "java(meterReading.getMeter().getFlat().getBuildingNumber() + \"/\" + meterReading.getMeter().getFlat().getFlatNumber())")
    @Mapping(target = "meterType", source = "meter.type")
    @Mapping(target = "enteredById", source = "enteredBy.id")
    @Mapping(target = "enteredByEmail", source = "enteredBy.email")
    MeterReadingResponse toResponse(MeterReading meterReading);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "meter", ignore = true)
    @Mapping(target = "enteredAt", ignore = true)
    @Mapping(target = "enteredBy", ignore = true)
    MeterReading toEntity(CreateMeterReadingRequest request);
}
