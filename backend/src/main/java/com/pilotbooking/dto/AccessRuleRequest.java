package com.pilotbooking.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AccessRuleRequest {
    @NotBlank
    private String pathPattern;

    @NotBlank
    private String httpMethod; // GET, POST, PUT, PATCH, DELETE, ANY

    @NotBlank
    private String allowedRoles; // e.g. "ADMIN" or "ADMIN,OWNER"

    private Integer priority;

    private String description;
}
