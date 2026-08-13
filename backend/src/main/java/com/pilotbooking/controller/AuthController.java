package com.pilotbooking.controller;

import com.pilotbooking.base.BaseResponse;
import com.pilotbooking.base.Constants;
import com.pilotbooking.dto.LoginRequest;
import com.pilotbooking.dto.RegisterRequest;
import com.pilotbooking.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/register")
    public BaseResponse register(@Valid @RequestBody RegisterRequest request) {
        return BaseResponse.build(HttpStatus.CREATED)
                .message(Constants.REGISTER_SUCCESS)
                .data(authService.register(request));
    }

    @PostMapping("/login")
    public BaseResponse login(@Valid @RequestBody LoginRequest request) {
        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.LOGIN_SUCCESS)
                .data(authService.login(request));
    }
}
