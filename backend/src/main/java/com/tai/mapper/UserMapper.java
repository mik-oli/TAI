package com.tai.mapper;

import com.tai.dto.request.CreateUserRequest;
import com.tai.dto.response.UserResponse;
import com.tai.model.entity.User;
import org.mapstruct.*;

@Mapper(componentModel = "spring")
public interface UserMapper {

    @Mapping(target = "ownerId", source = "owner.id")
    @Mapping(target = "ownerFullName", expression = "java(user.getOwner() != null ? user.getOwner().getFirstName() + \" \" + user.getOwner().getLastName() : null)")
    UserResponse toResponse(User user);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "passwordHash", ignore = true)
    @Mapping(target = "owner", ignore = true)
    @Mapping(target = "active", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    User toEntity(CreateUserRequest request);
}
