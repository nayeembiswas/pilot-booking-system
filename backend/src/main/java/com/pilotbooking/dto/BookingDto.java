package com.pilotbooking.dto;

import com.pilotbooking.base.BaseDto;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;

@Data
@EqualsAndHashCode(callSuper = true)
public class BookingDto extends BaseDto {
    private Long ownerId;
    private String ownerName;
    private VesselDto vessel;
    private RouteDto route;
    private PilotDto pilot;
    private CouponDto coupon;
    private BigDecimal feeAmount;
    private String status;
    private String paymentStatus;
    private String rejectionReason;
}
