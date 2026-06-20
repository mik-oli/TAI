package com.tai.mapper;

import com.tai.dto.request.CreateMeterRequest;
import com.tai.dto.response.MeterResponse;
import com.tai.model.entity.Meter;
import org.mapstruct.*;

@Mapper(componentModel = "spring")
public interface MeterMapper {

    @Mapping(target = "flatId", source = "flat.id")
    MeterResponse toResponse(Meter meter);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "flat", ignore = true)
    @Mapping(target = "readings", ignore = true)
    Meter toEntity(CreateMeterRequest request);
}
