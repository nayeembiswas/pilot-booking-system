package com.pilotbooking.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AssignPilotRequest {
    @NotNull
    private Long pilotId;
}
