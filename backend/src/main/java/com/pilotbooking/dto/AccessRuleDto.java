package com.pilotbooking.dto;

import com.pilotbooking.base.BaseDto;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
public class AccessRuleDto extends BaseDto {
    private String pathPattern;
    private String httpMethod;
    private String allowedRoles;
    private Integer priority;
    private boolean active;
    private String description;
}
