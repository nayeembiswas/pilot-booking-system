package com.pilotbooking.dto;

import com.pilotbooking.base.BaseDto;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
public class PilotDto extends BaseDto {
    private String fullName;
    private String licenseNumber;
    private String phone;
    private String email;
    private boolean available;
}
