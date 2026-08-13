package com.pilotbooking.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class VesselRequest {
    @NotBlank
    private String name;

    @NotBlank
    private String registrationNumber;

    @NotBlank
    private String type;

    private String description;
}
