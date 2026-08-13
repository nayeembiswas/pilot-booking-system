package com.pilotbooking.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

/**
 * Enables @CreatedDate/@LastModifiedDate handling on BaseEntity.
 * createdBy/updatedBy are stamped manually by BaseService instead of via
 * an AuditorAware, since the same value (current user's email) is already
 * threaded through LoggedInUserDto for other purposes.
 */
@Configuration
@EnableJpaAuditing
public class JpaAuditingConfig {
}
