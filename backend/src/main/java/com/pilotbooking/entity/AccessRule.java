package com.pilotbooking.entity;

import com.pilotbooking.base.BaseEntity;
import com.pilotbooking.enums.HttpMethodType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

/**
 * A single centrally-managed authorization rule: "requests matching
 * {httpMethod} + {pathPattern} require one of {allowedRoles}".
 *
 * This table is the single source of truth for role-based access control
 * in the system — read by AccessControlInterceptor on every request instead
 * of scattering @PreAuthorize/hasRole checks across individual controllers.
 * Admins can manage these rules at runtime via /api/access-rules.
 */
@Entity
@Table(name = "access_rules")
@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AccessRule extends BaseEntity {

    @Column(nullable = false)
    private String pathPattern;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private HttpMethodType httpMethod;

    /** Comma-separated role names allowed to hit this path+method, e.g. "ADMIN" or "ADMIN,OWNER". */
    @Column(nullable = false)
    private String allowedRoles;

    /** Higher priority rules are evaluated first when multiple rules match the same request. */
    @Column(nullable = false)
    @Builder.Default
    private Integer priority = 0;

    @Column(nullable = false)
    @Builder.Default
    private boolean active = true;

    private String description;
}
