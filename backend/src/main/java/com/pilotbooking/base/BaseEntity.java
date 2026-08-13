package com.pilotbooking.base;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.MappedSuperclass;
import lombok.Data;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

/**
 * Common audit + soft-delete columns shared by every entity in the system.
 * Every entity extends this instead of declaring its own id/audit fields.
 *
 * @EntityListeners(AuditingEntityListener.class) here (on the mapped
 * superclass, inherited by every subclass entity) is what actually makes
 * @CreatedDate/@LastModifiedDate populate on save — @EnableJpaAuditing
 * alone (in JpaAuditingConfig) is necessary but not sufficient; without
 * this listener createdAt would stay null and violate the NOT NULL column.
 */
@Component
@MappedSuperclass
@EntityListeners(AuditingEntityListener.class)
@Data
public class BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, updatable = false, length = 50)
    private String createdBy;

    @Column(nullable = false, updatable = false)
    @CreatedDate
    @JsonIgnore
    private LocalDateTime createdAt;

    @Column(length = 50)
    private String updatedBy;

    @LastModifiedDate
    @JsonIgnore
    private LocalDateTime updatedAt;

    @Column(columnDefinition = "boolean DEFAULT false", nullable = false)
    private Boolean isDeleted = false;

    @JsonIgnore
    private LocalDateTime deletedAt;
}
