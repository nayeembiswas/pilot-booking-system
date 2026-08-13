package com.pilotbooking.service;

import com.pilotbooking.base.BaseRepository;
import com.pilotbooking.base.BaseService;
import com.pilotbooking.base.exception.ServiceExceptionHolder;
import com.pilotbooking.dto.*;
import com.pilotbooking.entity.*;
import com.pilotbooking.enums.BookingStatus;
import com.pilotbooking.enums.PaymentStatus;
import com.pilotbooking.enums.VesselStatus;
import com.pilotbooking.repository.BookingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class BookingService extends BaseService<Booking, BookingDto> {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private VesselService vesselService;

    @Autowired
    private RouteService routeService;

    @Autowired
    private PilotService pilotService;

    @Autowired
    private CouponService couponService;

    @Autowired
    private CurrentUserService currentUserService;

    @Override
    protected BaseRepository<Booking> getRepository() {
        return bookingRepository;
    }

    @Override
    protected Booking toEntity(BookingDto dto) {
        // Generic create-from-DTO isn't used for bookings — createBooking() below
        // builds the entity from vessel/route selection instead.
        throw new UnsupportedOperationException("Use createBooking(BookingRequest) instead");
    }

    @Override
    protected BookingDto toDto(Booking entity) {
        BookingDto dto = new BookingDto();
        dto.setId(entity.getId());
        dto.setOwnerId(entity.getOwner().getId());
        dto.setOwnerName(entity.getOwner().getFullName());
        dto.setVessel(toVesselDto(entity.getVessel()));
        dto.setRoute(toRouteDto(entity.getRoute()));
        if (entity.getPilot() != null) {
            dto.setPilot(toPilotDto(entity.getPilot()));
        }
        if (entity.getCoupon() != null) {
            dto.setCoupon(toCouponDto(entity.getCoupon()));
        }
        dto.setFeeAmount(entity.getFeeAmount());
        dto.setStatus(entity.getStatus().name());
        dto.setPaymentStatus(entity.getPaymentStatus().name());
        dto.setRejectionReason(entity.getRejectionReason());
        return dto;
    }

    private VesselDto toVesselDto(Vessel v) {
        VesselDto dto = new VesselDto();
        dto.setId(v.getId());
        dto.setName(v.getName());
        dto.setRegistrationNumber(v.getRegistrationNumber());
        dto.setType(v.getType());
        dto.setStatus(v.getStatus().name());
        return dto;
    }

    private RouteDto toRouteDto(Route r) {
        RouteDto dto = new RouteDto();
        dto.setId(r.getId());
        dto.setOrigin(r.getOrigin());
        dto.setDestination(r.getDestination());
        dto.setServiceFee(r.getServiceFee());
        dto.setActive(r.isActive());
        return dto;
    }

    private PilotDto toPilotDto(Pilot p) {
        PilotDto dto = new PilotDto();
        dto.setId(p.getId());
        dto.setFullName(p.getFullName());
        dto.setLicenseNumber(p.getLicenseNumber());
        dto.setAvailable(p.isAvailable());
        return dto;
    }

    private CouponDto toCouponDto(Coupon c) {
        CouponDto dto = new CouponDto();
        dto.setId(c.getId());
        dto.setCode(c.getCode());
        dto.setAmount(c.getAmount());
        dto.setStatus(c.getStatus().name());
        return dto;
    }

    /**
     * Step 5-6: Owner selects an approved vessel/vehicle and route.
     * System calculates the fee from the selected route.
     */
    @Transactional
    public BookingDto createBooking(BookingRequest request) {
        User owner = currentUserService.getCurrentUser();

        Vessel vessel = vesselService.getVesselOwnedByCurrentUser(request.getVesselId());
        if (vessel.getStatus() != VesselStatus.APPROVED) {
            throw new ServiceExceptionHolder.BadRequestException("Only approved vessels/vehicles can be booked");
        }

        Route route = routeService.getRouteEntityOrThrow(request.getRouteId());
        if (!route.isActive()) {
            throw new ServiceExceptionHolder.BadRequestException("This route is not currently active");
        }

        Booking booking = Booking.builder()
                .owner(owner)
                .vessel(vessel)
                .route(route)
                .feeAmount(route.getServiceFee())
                .status(BookingStatus.PENDING_APPROVAL)
                .paymentStatus(PaymentStatus.UNPAID)
                .build();
        booking.setCreatedBy(owner.getEmail());
        booking.setIsDeleted(false);

        return toDto(bookingRepository.save(booking));
    }

    /**
     * Step 7-9: Owner applies a valid coupon for payment.
     * System validates the coupon; if valid, payment status becomes PAID.
     */
    @Transactional
    public BookingDto payWithCoupon(Long bookingId, ApplyCouponRequest request) {
        User owner = currentUserService.getCurrentUser();
        Booking booking = getBookingEntityOrThrow(bookingId);

        if (!booking.getOwner().getId().equals(owner.getId())) {
            throw new ServiceExceptionHolder.ForbiddenException("You do not own this booking");
        }

        if (booking.getPaymentStatus() == PaymentStatus.PAID) {
            throw new ServiceExceptionHolder.BadRequestException("This booking has already been paid");
        }

        Coupon coupon = couponService.validateCouponForOwner(
                request.getCouponCode(), owner, booking.getFeeAmount());

        couponService.markUsed(coupon);

        booking.setCoupon(coupon);
        booking.setPaymentStatus(PaymentStatus.PAID);
        booking.setUpdatedBy(currentUsername());

        return toDto(bookingRepository.save(booking));
    }

    /**
     * Step 10: Admin approves the booking and assigns an available pilot/service provider.
     * Approval requires payment to already be PAID.
     */
    @Transactional
    public BookingDto approveAndAssign(Long bookingId, AssignPilotRequest request) {
        Booking booking = getBookingEntityOrThrow(bookingId);

        if (booking.getPaymentStatus() != PaymentStatus.PAID) {
            throw new ServiceExceptionHolder.BadRequestException("Booking must be paid before it can be approved");
        }
        if (booking.getStatus() != BookingStatus.PENDING_APPROVAL) {
            throw new ServiceExceptionHolder.BadRequestException("Only pending bookings can be approved");
        }

        Pilot pilot = pilotService.getPilotEntityOrThrow(request.getPilotId());
        if (!pilot.isAvailable()) {
            throw new ServiceExceptionHolder.BadRequestException("Selected pilot/service provider is not available");
        }

        pilot.setAvailable(false);
        pilot.setUpdatedBy(currentUsername());

        booking.setPilot(pilot);
        booking.setStatus(BookingStatus.ASSIGNED);
        booking.setUpdatedBy(currentUsername());

        return toDto(bookingRepository.save(booking));
    }

    @Transactional
    public BookingDto reject(Long bookingId, RejectRequest request) {
        Booking booking = getBookingEntityOrThrow(bookingId);
        if (booking.getStatus() != BookingStatus.PENDING_APPROVAL) {
            throw new ServiceExceptionHolder.BadRequestException("Only pending bookings can be rejected");
        }
        booking.setStatus(BookingStatus.REJECTED);
        booking.setRejectionReason(request.getReason());
        booking.setUpdatedBy(currentUsername());
        return toDto(bookingRepository.save(booking));
    }

    @Transactional
    public BookingDto complete(Long bookingId) {
        Booking booking = getBookingEntityOrThrow(bookingId);
        if (booking.getStatus() != BookingStatus.ASSIGNED) {
            throw new ServiceExceptionHolder.BadRequestException("Only assigned bookings can be marked completed");
        }
        booking.setStatus(BookingStatus.COMPLETED);
        booking.setUpdatedBy(currentUsername());
        if (booking.getPilot() != null) {
            booking.getPilot().setAvailable(true);
        }
        return toDto(bookingRepository.save(booking));
    }

    public List<BookingDto> getMyBookings() {
        User owner = currentUserService.getCurrentUser();
        return bookingRepository.findByOwnerIdAndIsDeleted(owner.getId(), false).stream()
                .map(this::toDto).collect(Collectors.toList());
    }

    public List<BookingDto> getAllBookings() {
        return bookingRepository.findByIsDeleted(false).stream().map(this::toDto).collect(Collectors.toList());
    }

    public BookingDto getBookingDetail(Long id) {
        return toDto(getBookingEntityOrThrow(id));
    }

    public Booking getBookingEntityOrThrow(Long id) {
        return bookingRepository.findByIdAndIsDeleted(id, false)
                .orElseThrow(() -> new ServiceExceptionHolder.ResourceNotFoundException("Booking not found with id: " + id));
    }
}
