package com.tai.mapper;

import com.tai.dto.request.CreateOwnerRequest;
import com.tai.dto.request.UpdateOwnerRequest;
import com.tai.dto.response.OwnerResponse;
import com.tai.dto.response.OwnerSummaryResponse;
import com.tai.model.entity.Owner;
import org.mapstruct.*;

@Mapper(componentModel = "spring")
public interface OwnerMapper {

    OwnerResponse toResponse(Owner owner);

    OwnerSummaryResponse toSummaryResponse(Owner owner);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "payerCode", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "flats", ignore = true)
    @Mapping(target = "users", ignore = true)
    Owner toEntity(CreateOwnerRequest request);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "payerCode", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "flats", ignore = true)
    @Mapping(target = "users", ignore = true)
    void updateEntity(UpdateOwnerRequest request, @MappingTarget Owner owner);
}
