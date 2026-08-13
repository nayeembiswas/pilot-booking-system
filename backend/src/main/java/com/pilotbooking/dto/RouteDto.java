package com.pilotbooking.dto;

import com.pilotbooking.base.BaseDto;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;

@Data
@EqualsAndHashCode(callSuper = true)
public class RouteDto extends BaseDto {
    private String origin;
    private String destination;
    private BigDecimal serviceFee;
    private boolean active;
    private String description;
}
