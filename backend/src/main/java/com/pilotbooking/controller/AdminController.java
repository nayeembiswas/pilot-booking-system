package com.pilotbooking.controller;

import com.pilotbooking.base.BaseResponse;
import com.pilotbooking.base.Constants;
import com.pilotbooking.dto.BookingDto;
import com.pilotbooking.dto.CouponDto;
import com.pilotbooking.dto.VesselDto;
import com.pilotbooking.enums.BookingStatus;
import com.pilotbooking.enums.CouponStatus;
import com.pilotbooking.enums.Role;
import com.pilotbooking.enums.VesselStatus;
import com.pilotbooking.repository.PilotRepository;
import com.pilotbooking.repository.RouteRepository;
import com.pilotbooking.repository.UserRepository;
import com.pilotbooking.service.BookingService;
import com.pilotbooking.service.CouponService;
import com.pilotbooking.service.VesselService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Simple report and status tracking for the admin dashboard.
 */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private VesselService vesselService;

    @Autowired
    private RouteRepository routeRepository;

    @Autowired
    private PilotRepository pilotRepository;

    @Autowired
    private CouponService couponService;

    @Autowired
    private BookingService bookingService;

    @GetMapping("/summary")
    public BaseResponse getSummary() {
        List<BookingDto> bookings = bookingService.getAllBookings();
        List<VesselDto> vessels = vesselService.findAll();
        List<CouponDto> coupons = couponService.getAllCoupons();

        Map<String, Long> bookingsByStatus = new LinkedHashMap<>();
        for (BookingStatus status : BookingStatus.values()) {
            bookingsByStatus.put(status.name(),
                    bookings.stream().filter(b -> b.getStatus().equals(status.name())).count());
        }

        Map<String, Long> vesselsByStatus = new LinkedHashMap<>();
        for (VesselStatus status : VesselStatus.values()) {
            vesselsByStatus.put(status.name(),
                    vessels.stream().filter(v -> v.getStatus().equals(status.name())).count());
        }

        Map<String, Long> couponsByStatus = new LinkedHashMap<>();
        for (CouponStatus status : CouponStatus.values()) {
            couponsByStatus.put(status.name(),
                    coupons.stream().filter(c -> c.getStatus().equals(status.name())).count());
        }

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("totalOwners", userRepository.findByIsDeleted(false).stream()
                .filter(u -> u.getRole() == Role.OWNER).count());
        summary.put("totalVessels", vessels.size());
        summary.put("vesselsByStatus", vesselsByStatus);
        summary.put("totalRoutes", routeRepository.findByIsDeleted(false).size());
        summary.put("totalPilots", pilotRepository.findByIsDeleted(false).size());
        summary.put("availablePilots", pilotRepository.findByAvailableTrueAndIsDeleted(false).size());
        summary.put("totalCoupons", coupons.size());
        summary.put("couponsByStatus", couponsByStatus);
        summary.put("totalBookings", bookings.size());
        summary.put("bookingsByStatus", bookingsByStatus);

        return BaseResponse.build(HttpStatus.OK)
                .message(Constants.FETCH_SUCCESS)
                .data(summary);
    }
}
