package com.pilotbooking.controller;

import com.pilotbooking.base.BaseResponse;
import com.pilotbooking.base.Constants;
import com.pilotbooking.dto.RejectRequest;
import com.pilotbooking.dto.VesselRequest;
import com.pilotbooking.service.VesselService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

/**
 * Note: no @PreAuthorize / hasRole here — role checks for these endpoints
 * are centrally enforced by AccessControlInterceptor against the
 * access_rules table (see AccessRuleController / data.sql seed rows).
 */
@RestController
@RequestMapping("/api/vessels")
public class VesselController {

    @Autowired
    private VesselService vesselService;

    // --- Owner endpoints ---

    @PostMapping
    public BaseResponse addVessel(@Valid @RequestBody VesselRequest request) {
        return BaseResponse.build(HttpStatus.CREATED)
                .message(Constants.SAVE_SUCCESS)
                .data(vesselService.addVessel(request));
    }

    @GetMapping("/my")
    public BaseResponse getMyVessels() {
        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.FETCH_SUCCESS)
                .data(vesselService.getMyVessels());
    }

    @GetMapping("/my/approved")
    public BaseResponse getMyApprovedVessels() {
        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.FETCH_SUCCESS)
                .data(vesselService.getMyApprovedVessels());
    }

    // --- Admin endpoints ---

    @GetMapping
    public BaseResponse getAllVessels() {
        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.FETCH_SUCCESS)
                .data(vesselService.findAll());
    }

    @GetMapping("/pending")
    public BaseResponse getPendingVessels() {
        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.FETCH_SUCCESS)
                .data(vesselService.getPendingVessels());
    }

    @PatchMapping("/{id}/approve")
    public BaseResponse approve(@PathVariable Long id) {
        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.APPROVE_SUCCESS)
                .data(vesselService.approve(id));
    }

    @PatchMapping("/{id}/reject")
    public BaseResponse reject(@PathVariable Long id, @RequestBody RejectRequest request) {
        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.REJECT_SUCCESS)
                .data(vesselService.reject(id, request));
    }
}
