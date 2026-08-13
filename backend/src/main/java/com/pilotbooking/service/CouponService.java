package com.pilotbooking.service;

import com.pilotbooking.base.BaseRepository;
import com.pilotbooking.base.BaseService;
import com.pilotbooking.base.exception.ServiceExceptionHolder;
import com.pilotbooking.dto.CouponDto;
import com.pilotbooking.dto.CouponIssueRequest;
import com.pilotbooking.entity.Coupon;
import com.pilotbooking.entity.User;
import com.pilotbooking.enums.CouponStatus;
import com.pilotbooking.repository.CouponRepository;
import com.pilotbooking.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CouponService extends BaseService<Coupon, CouponDto> {

    private static final String ALPHANUMERIC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    @Autowired
    private CouponRepository couponRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CurrentUserService currentUserService;

    @Override
    protected BaseRepository<Coupon> getRepository() {
        return couponRepository;
    }



    public CouponDto issueCoupon(CouponIssueRequest request) {
        User owner = userRepository.findByIdAndIsDeleted(request.getOwnerId(), false)
                .orElseThrow(() -> new ServiceExceptionHolder.ResourceNotFoundException("Owner not found with id: " + request.getOwnerId()));

        if (request.getExpiryDate().isBefore(LocalDate.now())) {
            throw new ServiceExceptionHolder.BadRequestException("Expiry date must be in the future");
        }

        Coupon coupon = Coupon.builder()
                .code(generateUniqueCode())
                .owner(owner)
                .amount(request.getAmount())
                .expiryDate(request.getExpiryDate())
                .status(CouponStatus.ACTIVE)
                .build();
        coupon.setCreatedBy(currentUsername());
        coupon.setIsDeleted(false);

        return toDto(couponRepository.save(coupon));
    }

    public List<CouponDto> getAllCoupons() {
        return couponRepository.findByIsDeleted(false).stream().map(this::toDto).collect(Collectors.toList());
    }

    public List<CouponDto> getMyCoupons() {
        User owner = currentUserService.getCurrentUser();
        return couponRepository.findByOwnerIdAndIsDeleted(owner.getId(), false).stream()
                .map(this::toDto).collect(Collectors.toList());
    }

    /**
     * Core coupon validation, per business rules:
     * active, not expired, not already used, belongs to the same owner,
     * and has enough amount to cover the route fee.
     */
    public Coupon validateCouponForOwner(String code, User owner, BigDecimal requiredFee) {
        Coupon coupon = couponRepository.findByCodeAndIsDeleted(code, false)
                .orElseThrow(() -> new ServiceExceptionHolder.ResourceNotFoundException("Coupon not found: " + code));

        if (!coupon.getOwner().getId().equals(owner.getId())) {
            throw new ServiceExceptionHolder.BadRequestException("This coupon does not belong to your account");
        }

        if (coupon.getStatus() == CouponStatus.USED) {
            throw new ServiceExceptionHolder.BadRequestException("This coupon has already been used");
        }

        if (coupon.getStatus() == CouponStatus.EXPIRED || coupon.getExpiryDate().isBefore(LocalDate.now())) {
            coupon.setStatus(CouponStatus.EXPIRED);
            couponRepository.save(coupon);
            throw new ServiceExceptionHolder.BadRequestException("This coupon has expired");
        }

        if (coupon.getAmount().compareTo(requiredFee) < 0) {
            throw new ServiceExceptionHolder.BadRequestException("Coupon amount is insufficient to cover the route fee");
        }

        return coupon;
    }

    public void markUsed(Coupon coupon) {
        coupon.setStatus(CouponStatus.USED);
        coupon.setUsedAt(LocalDateTime.now());
        coupon.setUpdatedBy(currentUsername());
        couponRepository.save(coupon);
    }

    private String generateUniqueCode() {
        String code;
        do {
            StringBuilder sb = new StringBuilder("CPN-");
            for (int i = 0; i < 8; i++) {
                sb.append(ALPHANUMERIC.charAt(RANDOM.nextInt(ALPHANUMERIC.length())));
            }
            code = sb.toString();
        } while (couponRepository.existsByCodeAndIsDeleted(code, false));
        return code;
    }
}
