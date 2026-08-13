package com.pilotbooking.dto;

import com.pilotbooking.base.BaseDto;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
public class UserDto extends BaseDto {
    private String fullName;
    private String email;
    private String phone;
    private String role;
    private boolean active;
}
