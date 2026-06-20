package com.tai.mapper;

import com.tai.dto.request.CreateRateRequest;
import com.tai.dto.response.RateResponse;
import com.tai.model.entity.Rate;
import org.mapstruct.*;

@Mapper(componentModel = "spring")
public interface RateMapper {

    @Mapping(target = "createdById", source = "createdBy.id")
    RateResponse toResponse(Rate rate);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "createdBy", ignore = true)
    Rate toEntity(CreateRateRequest request);
}
