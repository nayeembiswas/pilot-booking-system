package com.pilotbooking.config;

import com.pilotbooking.base.Constants;
import com.pilotbooking.base.exception.ServiceExceptionHolder;
import com.pilotbooking.entity.AccessRule;
import com.pilotbooking.enums.HttpMethodType;
import com.pilotbooking.repository.AccessRuleRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.util.AntPathMatcher;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

import java.util.Arrays;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Single, central point that decides whether the current user is allowed
 * to hit the current endpoint, based on rules stored in the access_rules
 * table (managed via AccessRuleController) instead of @PreAuthorize/
 * hasRole annotations scattered across every controller.
 *
 * If no rule matches a request, it falls through as allowed — Spring
 * Security's own authorizeHttpRequests() config still enforces the
 * baseline "must be authenticated" requirement beforehand.
 */
@Component
public class AccessControlInterceptor implements HandlerInterceptor {

    @Autowired
    private AccessRuleRepository accessRuleRepository;

    private final AntPathMatcher pathMatcher = new AntPathMatcher();

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        if (!(handler instanceof HandlerMethod)) {
            return true;
        }

        String path = request.getRequestURI();
        String method = request.getMethod();

        List<AccessRule> rules = accessRuleRepository.findByActiveTrueAndIsDeletedOrderByPriorityDesc(false);

        AccessRule matchedRule = rules.stream()
                .filter(rule -> pathMatcher.match(rule.getPathPattern(), path))
                .filter(rule -> rule.getHttpMethod() == HttpMethodType.ANY
                        || rule.getHttpMethod().name().equalsIgnoreCase(method))
                .findFirst()
                .orElse(null);

        // No explicit rule for this path/method -> defer to Spring Security's
        // baseline "must be authenticated" check; no extra role restriction.
        if (matchedRule == null) {
            return true;
        }

        Set<String> allowedRoles = Arrays.stream(matchedRule.getAllowedRoles().split(","))
                .map(String::trim)
                .filter(r -> !r.isEmpty())
                .collect(Collectors.toSet());

        String currentRole = extractCurrentRole();

        if (currentRole == null || !allowedRoles.contains(currentRole)) {
            throw new ServiceExceptionHolder.ForbiddenException(Constants.ACCESS_DENIED);
        }

        return true;
    }

    private String extractCurrentRole() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null) {
            return null;
        }
        for (GrantedAuthority authority : authentication.getAuthorities()) {
            String name = authority.getAuthority();
            if (name.startsWith("ROLE_")) {
                return name.substring("ROLE_".length());
            }
        }
        return null;
    }
}
