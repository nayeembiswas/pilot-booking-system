package com.pilotbooking.controller;

import com.pilotbooking.base.BaseResponse;
import com.pilotbooking.base.Constants;
import com.pilotbooking.dto.AccessRuleRequest;
import com.pilotbooking.service.AccessRuleService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

/**
 * Central management endpoint for role-based access rules. Every rule
 * created/updated here is read by AccessControlInterceptor on every
 * request — this replaces @PreAuthorize/hasRole scattered across
 * controllers with one DB-backed source of truth an admin can change
 * at runtime without a redeploy.
 */
@RestController
@RequestMapping("/api/access-rules")
public class AccessRuleController {

    @Autowired
    private AccessRuleService accessRuleService;

    @PostMapping
    public BaseResponse createRule(@Valid @RequestBody AccessRuleRequest request) {
        return BaseResponse.build(HttpStatus.CREATED)
                .message(Constants.SAVE_SUCCESS)
                .data(accessRuleService.createRule(request));
    }

    @GetMapping
    public BaseResponse getAllRules() {
        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.FETCH_SUCCESS)
                .data(accessRuleService.getAllRules());
    }

    @PutMapping("/{id}")
    public BaseResponse updateRule(@PathVariable Long id, @Valid @RequestBody AccessRuleRequest request) {
        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.UPDATE_SUCCESS)
                .data(accessRuleService.updateRule(id, request));
    }

    @PatchMapping("/{id}/activate")
    public BaseResponse activate(@PathVariable Long id) {
        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.UPDATE_SUCCESS)
                .data(accessRuleService.setActive(id, true));
    }

    @PatchMapping("/{id}/deactivate")
    public BaseResponse deactivate(@PathVariable Long id) {
        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.UPDATE_SUCCESS)
                .data(accessRuleService.setActive(id, false));
    }

    @DeleteMapping("/{id}")
    public BaseResponse delete(@PathVariable Long id) {
        accessRuleService.delete(id);
        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.DELETE_SUCCESS);
    }
}
