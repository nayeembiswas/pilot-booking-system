package com.pilotbooking.base;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.Data;
import org.springframework.context.annotation.Scope;
import org.springframework.stereotype.Component;
import org.springframework.web.context.WebApplicationContext;

import java.util.List;

/**
 * Holds the currently authenticated user's identity for the lifetime of a
 * single request. Populated by JwtAuthFilter right after the JWT is
 * validated, so any controller/service/BaseService can read "who is
 * logged in" from one place instead of re-parsing the token or hitting
 * SecurityContextHolder directly everywhere.
 */
@Component
@Scope(value = WebApplicationContext.SCOPE_REQUEST, proxyMode = org.springframework.context.annotation.ScopedProxyMode.TARGET_CLASS)
@Data
public class LoggedInUserDto {

    private Long userId;
    private String name;
    private String email;
    private String token;
    private List<String> roles;

    public String toJson() {
        try {
            return new ObjectMapper().writeValueAsString(this);
        } catch (JsonProcessingException e) {
            return "{}";
        }
    }

    public boolean hasRole(String role) {
        return roles != null && roles.contains(role);
    }
}
