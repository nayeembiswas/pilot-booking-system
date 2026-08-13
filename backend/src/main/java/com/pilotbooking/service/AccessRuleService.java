package com.pilotbooking.service;

import com.pilotbooking.base.BaseRepository;
import com.pilotbooking.base.BaseService;
import com.pilotbooking.dto.AccessRuleDto;
import com.pilotbooking.dto.AccessRuleRequest;
import com.pilotbooking.entity.AccessRule;
import com.pilotbooking.enums.HttpMethodType;
import com.pilotbooking.repository.AccessRuleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Manages the access_rules table that AccessControlInterceptor reads on
 * every request — this is the "DB for managing role checks" central point.
 */
@Service
public class AccessRuleService extends BaseService<AccessRule, AccessRuleDto> {

    @Autowired
    private AccessRuleRepository accessRuleRepository;

    @Override
    protected BaseRepository<AccessRule> getRepository() {
        return accessRuleRepository;
    }

    @Override
    protected AccessRule toEntity(AccessRuleDto dto) {
        return AccessRule.builder()
                .pathPattern(dto.getPathPattern())
                .httpMethod(HttpMethodType.valueOf(dto.getHttpMethod().toUpperCase()))
                .allowedRoles(dto.getAllowedRoles())
                .priority(dto.getPriority() == null ? 0 : dto.getPriority())
                .active(dto.isActive())
                .description(dto.getDescription())
                .build();
    }

    @Override
    protected AccessRuleDto toDto(AccessRule entity) {
        AccessRuleDto dto = new AccessRuleDto();
        dto.setId(entity.getId());
        dto.setPathPattern(entity.getPathPattern());
        dto.setHttpMethod(entity.getHttpMethod().name());
        dto.setAllowedRoles(entity.getAllowedRoles());
        dto.setPriority(entity.getPriority());
        dto.setActive(entity.isActive());
        dto.setDescription(entity.getDescription());
        return dto;
    }

    public AccessRuleDto createRule(AccessRuleRequest request) {
        AccessRule rule = AccessRule.builder()
                .pathPattern(request.getPathPattern())
                .httpMethod(HttpMethodType.valueOf(request.getHttpMethod().toUpperCase()))
                .allowedRoles(request.getAllowedRoles())
                .priority(request.getPriority() == null ? 0 : request.getPriority())
                .active(true)
                .description(request.getDescription())
                .build();
        rule.setCreatedBy(currentUsername());
        rule.setIsDeleted(false);
        return toDto(accessRuleRepository.save(rule));
    }

    public AccessRuleDto updateRule(Long id, AccessRuleRequest request) {
        AccessRule rule = getEntityOrThrow(id);
        rule.setPathPattern(request.getPathPattern());
        rule.setHttpMethod(HttpMethodType.valueOf(request.getHttpMethod().toUpperCase()));
        rule.setAllowedRoles(request.getAllowedRoles());
        rule.setPriority(request.getPriority() == null ? 0 : request.getPriority());
        rule.setDescription(request.getDescription());
        rule.setUpdatedBy(currentUsername());
        return toDto(accessRuleRepository.save(rule));
    }

    public AccessRuleDto setActive(Long id, boolean active) {
        AccessRule rule = getEntityOrThrow(id);
        rule.setActive(active);
        rule.setUpdatedBy(currentUsername());
        return toDto(accessRuleRepository.save(rule));
    }

    public List<AccessRuleDto> getAllRules() {
        return accessRuleRepository.findByIsDeleted(false).stream()
                .map(this::toDto).collect(Collectors.toList());
    }
}
