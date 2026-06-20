package com.tai.dto.response;

import com.tai.model.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OwnProfileResponse {

    private Long userId;
    private String email;
    private Role role;

    // Present only when the user is linked to an Owner (WLASCICIEL)
    private Long ownerId;
    private String firstName;
    private String lastName;
    private String phone;
    private String payerCode;
}
