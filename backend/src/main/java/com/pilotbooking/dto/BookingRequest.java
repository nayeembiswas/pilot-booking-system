package com.pilotbooking.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class BookingRequest {
    @NotNull
    private Long vesselId;

    @NotNull
    private Long routeId;
}
