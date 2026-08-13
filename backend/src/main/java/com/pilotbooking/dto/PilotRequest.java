package com.pilotbooking.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class PilotRequest {
    @NotBlank
    private String fullName;

    @NotBlank
    private String licenseNumber;

    private String phone;
    private String email;
}
