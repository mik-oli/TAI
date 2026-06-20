package com.tai.dto.response;

import com.tai.model.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {

    private Long id;
    private String email;
    private Role role;
    private Boolean active;
    private Long ownerId;
    private String ownerFullName;
    private LocalDateTime createdAt;
}
