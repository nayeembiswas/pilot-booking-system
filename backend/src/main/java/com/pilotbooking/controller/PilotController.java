package com.pilotbooking.controller;

import com.pilotbooking.base.BaseResponse;
import com.pilotbooking.base.Constants;
import com.pilotbooking.dto.PilotRequest;
import com.pilotbooking.service.PilotService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/pilots")
public class PilotController {

    @Autowired
    private PilotService pilotService;

    @PostMapping
    public BaseResponse addPilot(@Valid @RequestBody PilotRequest request) {
        return BaseResponse.build(HttpStatus.CREATED)
                .message(Constants.SAVE_SUCCESS)
                .data(pilotService.addPilot(request));
    }

    @GetMapping
    public BaseResponse getAllPilots() {
        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.FETCH_SUCCESS)
                .data(pilotService.getAllPilots());
    }

    @GetMapping("/available")
    public BaseResponse getAvailablePilots() {
        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.FETCH_SUCCESS)
                .data(pilotService.getAvailablePilots());
    }

    @PatchMapping("/{id}/availability")
    public BaseResponse setAvailability(@PathVariable Long id, @RequestParam boolean available) {
        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.UPDATE_SUCCESS)
                .data(pilotService.setAvailability(id, available));
    }
}
