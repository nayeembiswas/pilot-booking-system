package com.pilotbooking.controller;

import com.pilotbooking.base.BaseResponse;
import com.pilotbooking.base.Constants;
import com.pilotbooking.dto.RouteRequest;
import com.pilotbooking.service.RouteService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/routes")
public class RouteController {

    @Autowired
    private RouteService routeService;

    @GetMapping("/active")
    public BaseResponse getActiveRoutes() {
        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.FETCH_SUCCESS)
                .data(routeService.getActiveRoutes());
    }

    @GetMapping
    public BaseResponse getAllRoutes() {
        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.FETCH_SUCCESS)
                .data(routeService.getAllRoutes());
    }

    @PostMapping
    public BaseResponse createRoute(@Valid @RequestBody RouteRequest request) {
        return BaseResponse.build(HttpStatus.CREATED)
                .message(Constants.SAVE_SUCCESS)
                .data(routeService.createRoute(request));
    }

    @PutMapping("/{id}")
    public BaseResponse updateRoute(@PathVariable Long id, @Valid @RequestBody RouteRequest request) {
        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.UPDATE_SUCCESS)
                .data(routeService.updateRoute(id, request));
    }

    @PatchMapping("/{id}/activate")
    public BaseResponse activate(@PathVariable Long id) {
        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.UPDATE_SUCCESS)
                .data(routeService.setActive(id, true));
    }

    @PatchMapping("/{id}/deactivate")
    public BaseResponse deactivate(@PathVariable Long id) {
        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.UPDATE_SUCCESS)
                .data(routeService.setActive(id, false));
    }
}
