package com.pilotbooking.controller;

import com.pilotbooking.base.BaseResponse;
import com.pilotbooking.base.Constants;
import com.pilotbooking.dto.CouponIssueRequest;
import com.pilotbooking.service.CouponService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/coupons")
public class CouponController {

    @Autowired
    private CouponService couponService;

    @PostMapping("/issue")
    public BaseResponse issueCoupon(@Valid @RequestBody CouponIssueRequest request) {
        return BaseResponse.build(HttpStatus.CREATED)
                .message(Constants.SAVE_SUCCESS)
                .data(couponService.issueCoupon(request));
    }

    @GetMapping
    public BaseResponse getAllCoupons() {
        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.FETCH_SUCCESS)
                .data(couponService.getAllCoupons());
    }

    @GetMapping("/my")
    public BaseResponse getMyCoupons() {
        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.FETCH_SUCCESS)
                .data(couponService.getMyCoupons());
    }
}
