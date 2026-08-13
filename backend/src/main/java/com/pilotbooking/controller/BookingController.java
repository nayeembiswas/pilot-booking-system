package com.pilotbooking.controller;

import com.pilotbooking.base.BaseResponse;
import com.pilotbooking.base.Constants;
import com.pilotbooking.dto.ApplyCouponRequest;
import com.pilotbooking.dto.AssignPilotRequest;
import com.pilotbooking.dto.BookingRequest;
import com.pilotbooking.dto.RejectRequest;
import com.pilotbooking.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    @Autowired
    private BookingService bookingService;

    // --- Owner endpoints ---

    @PostMapping
    public BaseResponse createBooking(@Valid @RequestBody BookingRequest request) {
        return BaseResponse.build(HttpStatus.CREATED)
                .message(Constants.SAVE_SUCCESS)
                .data(bookingService.createBooking(request));
    }

    @PostMapping("/{id}/pay")
    public BaseResponse payWithCoupon(@PathVariable Long id, @Valid @RequestBody ApplyCouponRequest request) {
        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.PAYMENT_SUCCESS)
                .data(bookingService.payWithCoupon(id, request));
    }

    @GetMapping("/my")
    public BaseResponse getMyBookings() {
        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.FETCH_SUCCESS)
                .data(bookingService.getMyBookings());
    }

    // --- Admin endpoints ---

    @GetMapping
    public BaseResponse getAllBookings() {
        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.FETCH_SUCCESS)
                .data(bookingService.getAllBookings());
    }

    @PatchMapping("/{id}/approve")
    public BaseResponse approveAndAssign(@PathVariable Long id, @Valid @RequestBody AssignPilotRequest request) {
        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.APPROVE_SUCCESS)
                .data(bookingService.approveAndAssign(id, request));
    }

    @PatchMapping("/{id}/reject")
    public BaseResponse reject(@PathVariable Long id, @RequestBody RejectRequest request) {
        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.REJECT_SUCCESS)
                .data(bookingService.reject(id, request));
    }

    @PatchMapping("/{id}/complete")
    public BaseResponse complete(@PathVariable Long id) {
        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.COMPLETE_SUCCESS)
                .data(bookingService.complete(id));
    }

    // --- Shared ---

    @GetMapping("/{id}")
    public BaseResponse getBooking(@PathVariable Long id) {
        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.FETCH_SUCCESS)
                .data(bookingService.getBookingDetail(id));
    }
}
