package com.pilotbooking.base;

import com.fasterxml.jackson.annotation.JsonIgnore;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * Common fields shared by every entity-mirroring response DTO.
 * Request DTOs (payloads a client sends in) do NOT extend this — only
 * DTOs that represent an entity going back out to the client do.
 */
@Data
public abstract class BaseDto {

    private Long id;

    @JsonIgnore
    private String createdBy;

    @JsonIgnore
    private LocalDateTime createdOn;

    @JsonIgnore
    private String updatedBy;

    @JsonIgnore
    private LocalDateTime updatedOn;

    @JsonIgnore
    private Boolean isDeleted;
}
