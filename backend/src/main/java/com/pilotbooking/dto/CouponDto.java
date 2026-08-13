package com.pilotbooking.dto;

import com.pilotbooking.base.BaseDto;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
public class CouponDto extends BaseDto {
    private String code;
    private Long ownerId;
    private String ownerName;
    private BigDecimal amount;
    private LocalDate expiryDate;
    private String status;
    private LocalDateTime usedAt;
}
