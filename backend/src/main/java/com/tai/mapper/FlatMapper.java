package com.tai.mapper;

import com.tai.dto.request.CreateFlatRequest;
import com.tai.dto.request.UpdateFlatRequest;
import com.tai.dto.response.FlatResponse;
import com.tai.dto.response.FlatSummaryResponse;
import com.tai.model.entity.Flat;
import org.mapstruct.*;

@Mapper(componentModel = "spring", uses = {OwnerMapper.class, MeterMapper.class})
public interface FlatMapper {

    @Mapping(target = "owner", source = "owner")
    @Mapping(target = "meters", source = "meters")
    FlatResponse toResponse(Flat flat);

    @Mapping(target = "ownerFullName", expression = "java(flat.getOwner().getFirstName() + \" \" + flat.getOwner().getLastName())")
    FlatSummaryResponse toSummaryResponse(Flat flat);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "owner", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "meters", ignore = true)
    @Mapping(target = "charges", ignore = true)
    Flat toEntity(CreateFlatRequest request);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "owner", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "meters", ignore = true)
    @Mapping(target = "charges", ignore = true)
    void updateEntity(UpdateFlatRequest request, @MappingTarget Flat flat);
}
