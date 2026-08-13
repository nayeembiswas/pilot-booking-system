package com.pilotbooking.dto;

import com.pilotbooking.base.BaseDto;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
public class VesselDto extends BaseDto {
    private Long ownerId;
    private String ownerName;
    private String ownerEmail;
    private String name;
    private String registrationNumber;
    private String type;
    private String description;
    private String status;
    private String rejectionReason;
}
