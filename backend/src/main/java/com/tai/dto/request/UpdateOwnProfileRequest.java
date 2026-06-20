package com.tai.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateOwnProfileRequest {

    @Email
    @Size(max = 255)
    private String email;

    @Size(min = 8, max = 100)
    private String password;

    @Pattern(regexp = "^$|^\\d{9}$", message = "Numer telefonu musi składać się z 9 cyfr")
    private String phone;
}
